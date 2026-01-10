const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const si = require('systeminformation');
const axios = require('axios');

const app = express();
// ... (rest of imports/setup)

// ...

// Proxy/Analysis Endpoint (For Edge to request analysis)
app.post('/api/hub/analyze', async (req, res) => {
    const servers = fs.readJsonSync(AI_SERVERS_FILE);
    const activeServer = servers.find(s => s.enabled);

    if (!activeServer) {
        return res.status(503).json({ error: 'No active AI servers available' });
    }

    try {
        const aiUrl = `http://${activeServer.ip}:5001/detect`;

        // Forward headers (essential for metadata)
        const headers = { ...req.headers };
        // Remove host to avoid confusion
        delete headers['host'];
        delete headers['content-length'];

        // Log
        console.log(`[PROXY] Forwarding to ${aiUrl}`);

        const response = await axios({
            method: 'post',
            url: aiUrl,
            data: req, // Pipe the incoming binary stream directly
            headers: headers,
            responseType: 'json',
            timeout: 10000
        });

        // Forward successful response back to Edge
        res.json(response.data);

        // Optionally Log positive detections to Hub Database immediately
        if (response.data && response.data.detections && response.data.detections.length > 0) {
            const event = {
                id: Date.now() + Math.random(),
                timestamp: Date.now(),
                ...response.data, // contains detections
                cameraId: req.headers['camera-id'] // Capture source camera
            };
            // Async write to DB
            (async () => {
                const events = await fs.readJson(EVENTS_DB_FILE).catch(() => []);
                events.push(event);
                if (events.length > 1000) events.shift();
                await fs.writeJson(EVENTS_DB_FILE, events);
            })();
        }

    } catch (e) {
        console.error(`[PROXY ERROR] to ${activeServer.ip}:`, e.message);
        res.status(502).json({ error: "AI Server Process Failed", details: e.message });
    }
});
const PORT = 8080;

app.use(cors());
app.use(express.json());

// JSON Parsing Error Handler
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error('[API] Bad JSON:', err.message);
        return res.status(400).send({ error: "Invalid JSON payload" });
    }
    next();
});

// Request Logger
app.use((req, res, next) => {
    console.log(`[API] ${req.method} ${req.url} from ${req.ip}`);
    next();
});

const CONFIG_DIR = path.join(__dirname, 'config');
const USERS_FILE = path.join(CONFIG_DIR, 'users.json');
const AI_SERVERS_FILE = path.join(CONFIG_DIR, 'ai_servers.json');
const EVENTS_DB_FILE = path.join(CONFIG_DIR, 'events_db.json');
const NETWORK_FILE = path.join(CONFIG_DIR, 'network.json');

// Ensure config files exist
fs.ensureDirSync(CONFIG_DIR);
if (!fs.existsSync(USERS_FILE)) fs.writeJsonSync(USERS_FILE, [{ id: 1, username: 'admin', password: 'password', role: 'admin' }]);
if (!fs.existsSync(AI_SERVERS_FILE)) fs.writeJsonSync(AI_SERVERS_FILE, []);
if (!fs.existsSync(EVENTS_DB_FILE)) fs.writeJsonSync(EVENTS_DB_FILE, []);
if (!fs.existsSync(NETWORK_FILE)) fs.writeJsonSync(NETWORK_FILE, { interfaces: [], vpn: null });

// --- ENDPOINTS ---

// Users
app.get('/api/users', (req, res) => {
    try {
        const users = fs.readJsonSync(USERS_FILE);
        res.json(users.map(u => ({ id: u.id, username: u.username, role: u.role })));
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/users', (req, res) => {
    try {
        fs.writeJsonSync(USERS_FILE, req.body);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// AI Servers
app.get('/api/ai-servers', (req, res) => {
    try {
        const servers = fs.readJsonSync(AI_SERVERS_FILE);
        res.json(servers);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/ai-servers', (req, res) => {
    try {
        fs.writeJsonSync(AI_SERVERS_FILE, req.body);
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Network
app.get('/api/network', (req, res) => {
    try {
        const net = fs.readJsonSync(NETWORK_FILE);
        res.json(net);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// VPN Status (Mocked for now, or read from system)
app.get('/api/vpn/status', (req, res) => {
    // In a real scenario, check `wg show`
    res.json({ status: 'Connected', ip: '10.200.0.254', interface: 'wg1' });
});

// System Status
app.get('/api/system/status', async (req, res) => {
    try {
        const cpu = await si.currentLoad();
        const mem = await si.mem();
        const osInfo = await si.osInfo();
        res.json({
            cpu: Math.round(cpu.currentLoad),
            ram: Math.round((mem.active / mem.total) * 100),
            uptime: si.time().uptime,
            platform: `${osInfo.distro} ${osInfo.release}`
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Events Reception (From Edge/AI)
app.post('/api/events', async (req, res) => {
    try {
        const event = req.body;
        const events = await fs.readJson(EVENTS_DB_FILE);
        const newEvent = {
            id: Date.now() + Math.random(),
            timestamp: event.timestamp || Date.now(),
            ...event
        };
        events.push(newEvent);
        // Limit to last 1000 events
        if (events.length > 1000) events.shift();

        await fs.writeJson(EVENTS_DB_FILE, events);
        console.log(`[EVENT] Received from ${req.ip}: ${JSON.stringify(event)}`);
        res.json({ success: true, eventId: newEvent.id });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Dashboard Stats (Aggregated)
app.get('/api/hub/dashboard', async (req, res) => {
    try {
        const events = await fs.readJson(EVENTS_DB_FILE).catch(() => []);
        const servers = await fs.readJson(AI_SERVERS_FILE).catch(() => []);

        const totalEvents = events.length;
        const recentEvents = events.slice(-5).reverse();

        const totalServers = servers.length;
        const activeServers = servers.filter(s => s.enabled).length;

        const cpu = await si.currentLoad();
        const mem = await si.mem();

        res.json({
            totalEvents,
            recentEvents,
            aiServers: { total: totalServers, active: activeServers },
            system: {
                cpu: Math.round(cpu.currentLoad),
                mem: Math.round((mem.active / mem.total) * 100)
            }
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Proxy/Analysis Endpoint (For Edge to request analysis)
app.post('/api/hub/analyze', async (req, res) => {
    const servers = fs.readJsonSync(AI_SERVERS_FILE);
    const activeServer = servers.find(s => s.enabled);

    if (!activeServer) {
        return res.status(503).json({ error: 'No active AI servers available' });
    }

    try {
        console.log(`[PROXY] Forwarding analysis to ${activeServer.ip}`);
        // In a real scenario, we would stream the file or forward the body.
        // Assuming body contains image/url.
        // For now, mockup return since we don't have the full proxy logic here yet.
        // Or forward if it's a simple JSON request.
        // If it's multipart/form-data, we need multer.
        // Just returning mockup for connectivity test.
        res.json({ success: true, mock: "Forwarded to " + activeServer.ip });
    } catch (e) {
        res.status(502).json({ error: "AI Server Unreachable" });
    }
});

// Legacy Stats (Keep for compatibility)
app.get('/api/stats', (req, res) => {
    try {
        const { period, type } = req.query;
        const events = fs.readJsonSync(EVENTS_DB_FILE);

        // Simple mock aggregation
        const grouped = { "Total": {} };
        // Populate with dummy logic or real data
        res.json(grouped);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUB API Server running on port ${PORT}`);
});
