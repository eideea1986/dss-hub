import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, Activity, Power, Trash2, Plus, CheckCircle, XCircle } from 'lucide-react';
import API_BASE from '../../config';

export default function AIServers() {
    const [servers, setServers] = useState([]);
    const [newServer, setNewServer] = useState({ ip: '', name: '', enabled: true });

    useEffect(() => {
        fetchServers();
    }, []);

    const fetchServers = async () => {
        try {
            const res = await axios.get(`${API_BASE}/ai-servers`);
            setServers(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAdd = async () => {
        if (!newServer.ip) {
            alert("Introduceți o adresă IP validă.");
            return;
        }
        const updated = [...servers, { ...newServer, id: Date.now() }];
        try {
            await axios.post(`${API_BASE}/ai-servers`, updated);
            setServers(updated);
            setNewServer({ ip: '', name: '', enabled: true });
            alert("Server adăugat cu succes!");
        } catch (e) {
            console.error(e);
            alert("Eroare la salvare: " + e.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Sigur ștergeți acest server?")) return;
        const updated = servers.filter(s => s.id !== id);
        try {
            await axios.post(`${API_BASE}/ai-servers`, updated);
            setServers(updated);
        } catch (e) {
            console.error(e);
            alert("Eroare la ștergere: " + e.message);
        }
    };

    const toggleEnabled = async (id) => {
        const updated = servers.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s);
        try {
            await axios.post(`${API_BASE}/ai-servers`, updated);
            setServers(updated);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="animate-in">
            <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '30px' }}>Servere Analiză AI (Live)</h2>

            {/* Add New */}
            <div className="glass" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-dim)', display: 'block', marginBottom: '8px' }}>Adresă IP Server AI</label>
                    <input
                        className="input-field"
                        placeholder="ex: 192.168.120.209"
                        value={newServer.ip}
                        onChange={e => setNewServer({ ...newServer, ip: e.target.value })}
                    />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-dim)', display: 'block', marginBottom: '8px' }}>Nume (Opțional)</label>
                    <input
                        className="input-field"
                        placeholder="ex: Server Procesare 1"
                        value={newServer.name}
                        onChange={e => setNewServer({ ...newServer, name: e.target.value })}
                    />
                </div>
                <button className="btn-primary" onClick={handleAdd} style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '42px' }}>
                    <Plus size={18} /> Adaugă Server
                </button>
            </div>

            {/* List */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {servers.map(server => (
                    <div key={server.id} className="glass" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: '16px', fontWeight: 600 }}>{server.name || server.ip}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-dim)' }}>{server.ip}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                onClick={() => toggleEnabled(server.id)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                            >
                                {server.enabled ? <CheckCircle size={20} color="var(--success)" /> : <XCircle size={20} color="var(--text-dim)" />}
                            </button>
                            <button
                                onClick={() => handleDelete(server.id)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                            >
                                <Trash2 size={20} color="var(--danger)" />
                            </button>
                        </div>
                    </div>
                ))}
                {servers.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                        Nu există servere AI configurate. Evenimentele nu vor fi procesate.
                    </div>
                )}
            </div>
        </div>
    );
}
