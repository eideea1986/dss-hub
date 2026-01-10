import React, { useState, useEffect } from 'react';
import { Wifi, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';
import API_BASE from '../../config';

export default function HubConnection() {
    const [status, setStatus] = useState({ connected: false, latency: 0, lastSync: null });
    const [loading, setLoading] = useState(false);

    const checkConnection = async () => {
        setLoading(true);
        try {
            // Check connection to upstream Dispatch/Hub
            // const res = await axios.get('/api/upstream/status');
            // Mock for now
            await new Promise(r => setTimeout(r, 800));
            setStatus({
                connected: true,
                latency: Math.floor(Math.random() * 50) + 10,
                lastSync: new Date().toLocaleTimeString()
            });
        } catch (e) {
            setStatus({ connected: false, latency: 0, lastSync: null });
        }
        setLoading(false);
    };

    useEffect(() => {
        checkConnection();
    }, []);

    return (
        <div>
            <h2 style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
                <Wifi size={24} /> Conexiune HUB Central
            </h2>

            <div className="glass" style={{ padding: 30, maxWidth: 500 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <span style={{ fontSize: 16, color: "#aaa" }}>Status Conexiune:</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: "bold", color: status.connected ? "var(--success)" : "var(--danger)" }}>
                        {status.connected ? <CheckCircle size={20} /> : <XCircle size={20} />}
                        {status.connected ? "CONECTAT" : "DECONECTAT"}
                    </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <span style={{ fontSize: 16, color: "#aaa" }}>Latenta Retea:</span>
                    <span style={{ fontFamily: "monospace", fontSize: 16 }}>{status.latency} ms</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 30 }}>
                    <span style={{ fontSize: 16, color: "#aaa" }}>Ultima Sincronizare:</span>
                    <span style={{ fontFamily: "monospace", fontSize: 16 }}>{status.lastSync || "N/A"}</span>
                </div>

                <button
                    onClick={checkConnection}
                    disabled={loading}
                    style={{
                        width: "100%", padding: 12,
                        background: "var(--accent)", color: "#fff",
                        border: "none", borderRadius: 8,
                        fontSize: 14, fontWeight: 600,
                        cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: 10
                    }}
                >
                    <RefreshCw size={18} className={loading ? "spin" : ""} /> Verifică Acum
                </button>
            </div>

            <style>{`
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
