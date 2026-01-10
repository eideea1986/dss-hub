import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Cpu, Server, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import API_BASE from '../config';

export default function Dashboard() {
    const [stats, setStats] = useState(null);

    const fetchStats = async () => {
        try {
            const res = await axios.get(`${API_BASE}/hub/dashboard`);
            setStats(res.data);
        } catch (e) {
            console.error("Dashboard error", e);
        }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    if (!stats) return <div style={{ padding: '20px', color: '#888' }}>Se încarcă datele...</div>;

    return (
        <div className="animate-in" style={{ padding: '20px', height: '100%', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: 30, fontSize: '24px', fontWeight: 600 }}>Statistici DSS HUB</h2>

            {/* Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }}>

                {/* Total Events */}
                <div className="glass" style={{ padding: '25px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                        <div>
                            <div style={{ color: 'var(--text-dim)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Evenimente</div>
                            <div style={{ fontSize: '32px', fontWeight: 700, marginTop: '5px' }}>{stats.totalEvents}</div>
                        </div>
                        <div style={{ padding: '10px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '10px' }}>
                            <Activity size={24} color="#3b82f6" />
                        </div>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--success)' }}>
                        Monitorizare activă
                    </div>
                </div>

                {/* AI Servers */}
                <div className="glass" style={{ padding: '25px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                        <div>
                            <div style={{ color: 'var(--text-dim)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Servere AI</div>
                            <div style={{ fontSize: '32px', fontWeight: 700, marginTop: '5px' }}>{stats.aiServers.active} <span style={{ fontSize: '16px', color: '#666' }}>/ {stats.aiServers.total}</span></div>
                        </div>
                        <div style={{ padding: '10px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '10px' }}>
                            <Server size={24} color="#10b981" />
                        </div>
                    </div>
                    <div style={{ fontSize: '13px', color: stats.aiServers.active > 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {stats.aiServers.active > 0 ? 'Conexiuni stabile' : 'Niciun server activ'}
                    </div>
                </div>

                {/* System Load */}
                <div className="glass" style={{ padding: '25px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                        <div>
                            <div style={{ color: 'var(--text-dim)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Încărcare Sistem</div>
                            <div style={{ fontSize: '32px', fontWeight: 700, marginTop: '5px' }}>{stats.system.cpu}%</div>
                        </div>
                        <div style={{ padding: '10px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '10px' }}>
                            <Cpu size={24} color="#f59e0b" />
                        </div>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-dim)' }}>
                        RAM: {stats.system.mem}% Utilizat
                    </div>
                </div>
            </div>

            {/* Recent Activity List */}
            <div className="glass" style={{ padding: '25px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Activitate Recentă</h3>
                {stats.recentEvents.length === 0 ? (
                    <div style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '20px' }}>Nu există evenimente recente.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {stats.recentEvents.map((evt, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)' }}></div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 500 }}>Detectie {evt.objectType || 'Generic'}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Camera: {evt.camId} | NVR: {evt.nvrId}</div>
                                </div>
                                <div style={{ fontSize: '12px', color: '#666' }}>
                                    {new Date(evt.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    select: {
        padding: "8px 12px",
        background: "#333",
        color: "#fff",
        border: "1px solid #555",
        borderRadius: 4
    }
};

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
function getColor(index) {
    return COLORS[index % COLORS.length];
}
