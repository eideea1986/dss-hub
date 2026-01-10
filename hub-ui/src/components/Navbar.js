import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Settings, User, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
    const location = useLocation();

    const navItemStyle = (path) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        borderRadius: '8px',
        textDecoration: 'none',
        color: location.pathname.startsWith(path) ? '#3b82f6' : '#94a3b8',
        background: location.pathname.startsWith(path) ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
        fontWeight: 500,
        transition: 'all 0.2s'
    });

    return (
        <nav className="glass" style={{
            height: '64px',
            margin: '10px 10px 0 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            zIndex: 100
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontWeight: 'bold', color: 'white' }}>H</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '18px', letterSpacing: '-0.5px' }}>DSS HUB <span style={{ color: '#666', fontSize: '12px', fontWeight: 400 }}>v2.5</span></span>
                </div>

                <div style={{ display: 'flex', gap: '5px' }}>
                    <Link to="/" style={navItemStyle('/')}>
                        <LayoutDashboard size={18} /> Dashboard
                    </Link>
                    <Link to="/settings" style={navItemStyle('/settings')}>
                        <Settings size={18} /> Setări
                    </Link>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{user?.username || 'Administrator'}</div>
                    <div style={{ fontSize: '11px', color: '#666' }}>Conectat</div>
                </div>
                <div
                    onClick={onLogout}
                    style={{
                        width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                >
                    <LogOut size={18} color="#94a3b8" />
                </div>
            </div>
        </nav>
    );
}
