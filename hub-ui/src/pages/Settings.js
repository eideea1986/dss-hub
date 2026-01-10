import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Monitor, Users, Network, Server, Globe } from 'lucide-react';
import SystemStatus from './settings/SystemStatus';
import UsersSettings from './settings/Users';
import NetworkSettings from './settings/Network';
import VPN from './settings/VPN';
import AIServers from './settings/AIServers';

export default function Settings() {
    const location = useLocation();

    const menuItems = [
        { label: 'Status Sistem', path: 'status', icon: <Monitor size={18} /> },
        { label: 'Utilizatori', path: 'users', icon: <Users size={18} /> },
        { label: 'Servere AI', path: 'ai-servers', icon: <Server size={18} /> },
        { label: 'Rețea', path: 'network', icon: <Network size={18} /> },
        { label: 'VPN', path: 'vpn', icon: <Globe size={18} /> },
    ];

    const sidebarItemStyle = (path) => {
        const fullPath = `/settings/${path}`;
        const isActive = location.pathname === fullPath || (path === 'status' && location.pathname === '/settings');
        return {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '8px',
            textDecoration: 'none',
            color: isActive ? 'white' : 'var(--text-dim)',
            background: isActive ? 'var(--accent)' : 'transparent',
            fontWeight: isActive ? 600 : 400,
            marginBottom: '4px',
            transition: 'all 0.2s',
            boxShadow: isActive ? '0 4px 12px var(--accent-glow)' : 'none'
        };
    };

    return (
        <div style={{ display: 'flex', height: '100%', padding: '10px 10px 20px 10px', gap: '10px' }}>
            {/* Sidebar */}
            <div className="glass" style={{ width: 'var(--sidebar-w)', padding: '15px', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ fontSize: '14px', color: '#666', marginBottom: '20px', paddingLeft: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>MENIU SETĂRI</h2>
                <div style={{ flex: 1 }}>
                    {menuItems.map(item => (
                        <Link key={item.path} to={`/settings/${item.path}`} style={sidebarItemStyle(item.path)}>
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}
                </div>
                <div style={{ padding: '20px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Hub Node ID</div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent)' }}>HUB-192.168.120.205</div>
                </div>
            </div>

            {/* Content Area */}
            <div className="glass" style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
                <Routes>
                    <Route path="/" element={<SystemStatus />} />
                    <Route path="status" element={<SystemStatus />} />
                    <Route path="users" element={<UsersSettings />} />
                    <Route path="network" element={<NetworkSettings />} />
                    <Route path="vpn" element={<VPN />} />
                    <Route path="ai-servers" element={<AIServers />} />
                </Routes>
            </div>
        </div>
    );
}
