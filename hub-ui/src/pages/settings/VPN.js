import React, { useState, useEffect } from 'react';
import { Globe, ShieldCheck, Lock, RefreshCw } from 'lucide-react';
import axios from 'axios';
import API_BASE from '../../config';

export default function VPN() {
    const [vpnData, setVpnData] = useState({ status: 'Connecting...', ip: '...', interface: 'wg1' });
    const [loading, setLoading] = useState(true);

    const fetchStatus = () => {
        setLoading(true);
        axios.get(`${API_BASE}/vpn/status`)
            .then(res => {
                setVpnData(res.data);
                setLoading(false);
            })
            .catch(() => {
                setVpnData({ status: 'Error', ip: 'N/A', interface: 'wg1' });
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 10000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="animate-in">
            <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '30px' }}>Conexiune VPN Dispatch</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                <div className="glass" style={{ padding: '30px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ShieldCheck size={18} color="var(--accent)" /> Configurare WireGuard (P2P Stream)
                    </h3>

                    <p style={{ color: 'var(--text-dim)', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px' }}>
                        HUB-ul este configurat ca nod central de procesare AI. Autentificarea se realizează prin serverul Dispatch,
                        permițând conexiuni Peer-to-Peer securizate cu dispozitivele Edge.
                    </p>

                    <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '10px' }}>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '11px', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>Network Role</label>
                            <div style={{ fontSize: '16px', fontWeight: 600 }}>AI Processing Hub</div>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ fontSize: '11px', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>Tunnel Type</label>
                            <div style={{ fontSize: '16px', fontWeight: 600 }}>WireGuard L3 Tunnel</div>
                        </div>
                        <div>
                            <label style={{ fontSize: '11px', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>Allowed Traffic</label>
                            <div style={{ fontSize: '16px', fontWeight: 600 }}>10.200.0.0/16 (Management & AI)</div>
                        </div>
                    </div>

                    <div style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
                        <button className="btn-primary" style={{ flex: 1 }} onClick={fetchStatus}>Actualizează Status</button>
                    </div>
                </div>

                <div className="glass" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                    <div style={{
                        width: '80px', height: '80px', borderRadius: '50%',
                        background: vpnData.status === 'Connected' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.03)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px',
                        boxShadow: vpnData.status === 'Connected' ? '0 0 20px rgba(16, 185, 129, 0.2)' : 'none'
                    }}>
                        <Globe size={40} color={vpnData.status === 'Connected' ? 'var(--success)' : 'var(--text-dim)'} className={loading ? "spin" : ""} />
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '5px', color: vpnData.status === 'Connected' ? '#fff' : 'var(--text-dim)' }}>{vpnData.status}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-dim)', marginBottom: '25px' }}>Tunel către Dispecerat Central</div>

                    <div style={{ width: '100%', background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '10px', textAlign: 'left' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Interfață Tunel</span>
                            <span style={{ fontSize: '12px', fontWeight: 600 }}>{vpnData.interface}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>IP VPN</span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent)' }}>{vpnData.ip}</span>
                        </div>
                    </div>

                    <button
                        onClick={fetchStatus}
                        style={{ marginTop: '20px', background: 'transparent', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}
                    >
                        <RefreshCw size={14} className={loading ? "spin" : ""} /> Reinițializează legătura
                    </button>
                </div>
            </div>
        </div>
    );
}
