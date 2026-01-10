import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Network as NetworkIcon, Globe, Wifi, Shield } from 'lucide-react';
import API_BASE from '../../config';

export default function Network() {
    const [data, setData] = useState({ interfaces: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNetwork = async () => {
            try {
                const res = await axios.get(`${API_BASE}/network`);
                setData(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchNetwork();
    }, []);

    if (loading) return <div>Interogare interfețe rețea...</div>;

    return (
        <div className="animate-in">
            <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '30px' }}>Configurare Rețea</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '20px' }}>
                {data.interfaces.map((iface, idx) => (
                    <div key={idx} className="glass" style={{ padding: '25px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <NetworkIcon size={20} color="var(--accent)" />
                            </div>
                            <div>
                                <div style={{ fontWeight: 600 }}>{iface.iface}</div>
                                <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{iface.operstate === 'up' ? 'ACTIVĂ' : 'INACTIVĂ'}</div>
                            </div>
                        </div>

                        <InfoRow label="Adresă IPv4" value={iface.ip4 || 'Nespecificat'} />
                        <InfoRow label="Mască Subrețea" value={iface.ip4_netmask || 'Nespecificat'} />
                        <InfoRow label="Adresă MAC" value={iface.mac} />
                        <InfoRow label="Tip" value={iface.type} />
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '30px', padding: '20px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.05)', border: '1px dashed var(--accent)', color: 'var(--accent)', fontSize: '14px', textAlign: 'center' }}>
                Pentru modificări avansate ale interfețelor (IP Static, DNS), vă rugăm să utilizați terminalul sistemului.
            </div>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-dim)' }}>{label}</span>
            <span style={{ fontSize: '13px', fontWeight: 500 }}>{value}</span>
        </div>
    );
}
