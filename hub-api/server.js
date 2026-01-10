const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const si = require('systeminformation');

const app = express();
const PORT = 8080; // Standard HUB port as requested

app.use(cors());
app.use(express.json());

// JSON Parsing Error Handler (Prevents crashes on bad payloads)
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        console.error('[API] Bad JSON:', err.message);
        return res.status(400).send({ error: "Invalid JSON payload" });
    }
    next();
});

// GLOBAL REQUEST LOGGER & CORS Headers
app.use((req, res, next) => {
    console.log(`[API] ${req.method} ${req.url} from ${req.ip}`);
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

const CONFIG_DIR = path.join(__dirname, 'config');
const USERS_FILE = path.join(CONFIG_DIR, 'users.json');
const AI_SERVERS_FILE = path.join(CONFIG_DIR, 'ai_servers.json');
const NETWORK_FILE = path.join(CONFIG_DIR, 'network.json');

// Ensure config directory and files exist
fs.ensureDirSync(CONFIG_DIR);
if (!fs.existsSync(USERS_FILE)) fs.writeJsonSync(USERS_FILE, [{ id: 1, username: 'admin', password: 'password', role: 'admin' }]);
if (!fs.existsSync(AI_SERVERS_FILE)) fs.writeJsonSync(AI_SERVERS_FILE, []);
if (!fs.existsSync(NETWORK_FILE)) fs.writeJsonSync(NETWORK_FILE, { interfaces: [], vpn: null });

// Dashboard Stats (Mock for now, will be updated by event reception logic)
let stats = {
    receivedCount: 0,
    distributedCount: 0,
    activeAI: 0,
    distribution: {}
};

// --- ROUTES ---

// Dashboard
app.get('/api/dashboard/stats', (req, res) => {
    stats.activeAI = fs.readJsonSync(AI_SERVERS_FILE).length;
    res.json(stats);
});

// System Status
app.get('/api/system/status', async (req, res) => {
    try {
        const cpu = await si.cpu();
        const mem = await si.mem();
        const os = await si.osInfo();
        res.json({
            cpu: { brand: cpu.brand, speed: cpu.speed, cores: cpu.cores },
            memory: { total: mem.total, free: mem.free, used: mem.used },
            os: { platform: os.platform, release: os.release, hostname: os.hostname }
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// VPN Status
app.get('/api/vpn/status', async (req, res) => {
    try {
        const { exec } = require('child_process');
        exec('wg show wg1 dump', (error, stdout, stderr) => {
            if (error || !stdout) {
                return res.json({ status: 'Disconnected', ip: 'N/A' });
            }
            const lines = stdout.trim().split('\n');
            if (lines.length > 0) {
                // Interface: wg1 <tab> pubkey <tab> port <tab> fwmark
                // We just need to know it's UP.
                // For IP, we can use 'ip addr show wg1'
                exec('ip addr show wg1', (err2, stdout2) => {
                    const ipMatch = stdout2 ? stdout2.match(/inet (\d+\.\d+\.\d+\.\d+)/) : null;
                    res.json({
                        status: 'Connected',
                        interface: 'wg1',
                        ip: ipMatch ? ipMatch[1] : '10.200.0.2',
                        handshake: stdout.includes('\t') ? 'Active' : 'Waiting'
                    });
                });
            } else {
                res.json({ status: 'Disconnected', ip: 'N/A' });
            }
        });
    } catch (e) {
        res.json({ status: 'Error', error: e.message });
    }
});

// AI Servers Management
app.get('/api/ai-servers', (req, res) => {
    res.json(fs.readJsonSync(AI_SERVERS_FILE));
});

app.post('/api/ai-servers', (req, res) => {
    try {
        const servers = req.body;
        console.log(`[Hub] Updating AI Servers:`, servers);
        fs.writeJsonSync(AI_SERVERS_FILE, servers);
        res.json({ status: 'ok' });
    } catch (e) {
        console.error(`[Hub] Failed to save AI Servers:`, e.message);
        res.status(500).json({ error: "Failed to save configuration" });
    }
});

// User Management
app.get('/api/users', (req, res) => {
    try {
        const users = fs.readJsonSync(USERS_FILE);
        res.json(users.map(u => ({ id: u.id, username: u.username, role: u.role })));
    } catch (e) { res.json([]); }
});

app.post('/api/users', (req, res) => {
    try {
        const users = req.body;
        fs.writeJsonSync(USERS_FILE, users);
        res.json({ status: 'ok' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Network Settings
app.get('/api/network', async (req, res) => {
    try {
        const config = fs.readJsonSync(NETWORK_FILE);
        const interfaces = await si.networkInterfaces();
        res.json({ config, interfaces });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/network', (req, res) => {
    try {
        const config = req.body;
        fs.writeJsonSync(NETWORK_FILE, config);
        res.json({ status: 'ok' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Proxy Analysis Request (Edge -> Hub -> AI Server)
app.post('/api/hub/analyze', async (req, res) => {
    try {
        const { axios } = require('axios'); // Ensure axios is available

        // 1. Load Configured AI Servers
        let aiServers = [];
        try {
            if (fs.existsSync(AI_SERVERS_FILE)) {
                aiServers = fs.readJsonSync(AI_SERVERS_FILE).filter(s => s.enabled);
            }
        } catch (e) { console.error("Error reading AI servers config:", e.message); }

        // Fallback or Load Balancing
        if (aiServers.length === 0) {
            // Default fallback if no config
            aiServers = [{ ip: "192.168.120.209", port: 5001 }];
        }

        // Simple Round-Robin or Pick First
        const node = aiServers[0];
        // Fix IP format if user entered just IP
        let targetUrl = node.ip;
        if (!targetUrl.startsWith('http')) targetUrl = `http://${targetUrl}`;
        // Append port if missing (assuming 5001 default for AI server)
        if (!targetUrl.match(/:\d+$/)) targetUrl = `${targetUrl}:5001`;

        console.log(`[Hub] Forwarding analysis to ${targetUrl}`);

        // 2. Forward Request
        // Payload: { image (base64), module, camId, ... }
        const response = await axios.post(`${targetUrl}/detect`, req.body, { timeout: 15000 });

        // 3. Log Transaction (Optional stats)
        stats.receivedCount++;
        stats.distributedCount++;

        // 4. Return Result to Edge
        res.json({ success: true, detections: response.data });

    } catch (e) {
        console.error("AI Proxy Error:", e.message);
        res.status(500).json({ success: false, error: "Hub failed to contact AI Server" });
    }
});

// Event Reception & Stats
const EVENTS_DB_FILE = path.join(CONFIG_DIR, 'events_db.json');
if (!fs.existsSync(EVENTS_DB_FILE)) fs.writeJsonSync(EVENTS_DB_FILE, []);

app.post('/api/hub/event', (req, res) => {
    // 1. Receive Event
    const event = req.body;

    const newEvent = {
        id: Date.now() + Math.random(),
        timestamp: event.timestamp || Date.now(),
        nvrId: event.nvr_id || "NVR-Unknown",
        camId: event.cam_id || "CAM-Unknown",
        requestType: event.requestType || "detection",
        analysisResult: event.analysisResult || "detected",
        duration: event.duration || 0,
        allocatedServer: "Local-209"
    };

    const events = fs.readJsonSync(EVENTS_DB_FILE);
    events.unshift(newEvent);
    if (events.length > 10000) events.length = 10000;
    fs.writeJsonSync(EVENTS_DB_FILE, events);

    res.json({ success: true, eventId: newEvent.id });
});

// Stats Endpoint for Dashboard
// Dashboard Stats Endpoint
app.get('/api/hub/dashboard', async (req, res) => {
    try {
        const events = await fs.readJson(EVENTS_DB_FILE).catch(() => []);
        const servers = await fs.readJson(AI_SERVERS_FILE).catch(() => []);

        const totalEvents = events.length;
        const recentEvents = events.slice(-5).reverse(); // Last 5 events

        const totalServers = servers.length;
        const activeServers = servers.filter(s => s.enabled).length;

        const cpu = await si.currentLoad();
        const mem = await si.mem();

        res.json({
            totalEvents,
            recentEvents,
            aiServers: {
                total: totalServers,
                active: activeServers
            },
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

app.get('/api/stats', (req, res) => {
    const { period, type } = req.query; // period: hours, days, months. type: total, nvr, camera
    const events = fs.readJsonSync(EVENTS_DB_FILE);
    const now = Date.now();

    let filtered = events;
    if (period === 'hours') filtered = events.filter(e => now - e.timestamp < 24 * 3600 * 1000);
    if (period === 'days') filtered = events.filter(e => now - e.timestamp < 30 * 24 * 3600 * 1000);

    const grouped = {};
    filtered.forEach(e => {
        let key = "Total";
        if (type === 'nvr') key = e.nvrId;
        if (type === 'camera') key = e.camId;

        const date = new Date(e.timestamp);
        let timeKey;
        if (period === 'hours') timeKey = `${date.getHours()}:00`;
        else if (period === 'days') timeKey = `${date.getDate()}/${date.getMonth() + 1}`;
        else timeKey = `${date.getMonth() + 1}/${date.getFullYear()}`;

        if (!grouped[key]) grouped[key] = {};
        if (!grouped[key][timeKey]) grouped[key][timeKey] = 0;
        grouped[key][timeKey]++;
    });

    res.json(grouped);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUB API Server running on port ${PORT}`);
});
