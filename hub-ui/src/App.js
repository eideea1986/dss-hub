import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import './styles/index.css';

function App() {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('hub_user');
        return saved ? JSON.parse(saved) : null;
    });

    const handleLogout = () => {
        if (window.confirm("Confirm Logout?")) {
            localStorage.removeItem('hub_user');
            setUser(null);
        }
    };

    if (!user && window.location.pathname !== '/login') {
        // For now, let's bypass login for development if user is null
        // setUser({ username: 'admin', role: 'admin' });
    }

    return (
        <Router>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw' }}>
                <Navbar user={user} onLogout={handleLogout} />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/settings/*" element={<Settings />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
