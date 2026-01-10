import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Cpu, RotateCcw } from 'lucide-react';
import API_BASE from '../../config';

export default function SystemStatus() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStatus = async () => {
        try {
            const res = await axios.get(`${API_BASE}/system/status`);
            setData(res.data);
        } catch (e) {
            console.error("Failed to fetch system status", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div>Se încarcă datele sistemului...</div>;

    const formatBytes = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const s = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + s[i];
    };

    const memPercent = data ? Math.round((data.memory.used / data.memory.total) * 100) : 0;

    return (
        <div className="animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Status Sistem</h2>
                <button className="btn-primary" onClick={fetchStatus} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <RotateCcw size={16} /> Actualizează
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
                {/* OS Info */}
                <div style={{ padding: '25px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <h3 style={{ fontSize: '16px', color: 'var(--accent)', marginBottom: '20px' }}>Hardware & OS</h3>
                    <InfoRow label="Hostname" value={data?.os.hostname} />
                    <InfoRow label="Platformă" value={data?.os.platform + ' ' + data?.os.release} />
                    <InfoRow label="Procesor" value={data?.cpu.brand} />
                    <InfoRow label="Nuclee" value={data?.cpu.cores} />
                    <InfoRow label="Viteză" value={data?.cpu.speed + ' GHz'} />
                </div>

                {/* Memory Status */}
                <div style={{ padding: '25px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <h3 style={{ fontSize: '16px', color: 'var(--accent)', marginBottom: '20px' }}>Memorie RAM</h3>
                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-dim)' }}>Utilizare</span>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{memPercent}%</span>
                        </div>
                        <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${memPercent}%`, background: 'var(--accent)', borderRadius: '4px' }}></div>
                        </div>
                    </div>
                    <InfoRow label="Total" value={formatBytes(data?.memory.total)} />
                    <InfoRow label="Utilizat" value={formatBytes(data?.memory.used)} />
                    <InfoRow label="Liber" value={formatBytes(data?.memory.free)} />
                </div>
            </div>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-dim)' }}>{label}</span>
            <span style={{ fontSize: '14px', fontWeight: 500 }}>{value}</span>
        </div>
    );
}
