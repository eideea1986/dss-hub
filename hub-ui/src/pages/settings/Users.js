import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Shield, Key, UserPlus, Trash2 } from 'lucide-react';
import API_BASE from '../../config';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [showAdd, setShowAdd] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'operator' });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get(`${API_BASE}/users`);
            setUsers(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAdd = async () => {
        if (!newUser.username || !newUser.password) {
            alert("Completați toate câmpurile!");
            return;
        }
        const updated = [...users, { ...newUser, id: Date.now() }];
        try {
            await axios.post(`${API_BASE}/users`, updated);
            setUsers(updated);
            setNewUser({ username: '', password: '', role: 'operator' });
            setShowAdd(false);
            alert("Utilizator adăugat cu succes!");
        } catch (e) {
            console.error(e);
            alert("Eroare la adăugare: " + e.message);
        }
    };

    const handleDelete = async (id) => {
        if (users.length === 1) return alert("Nu puteți șterge ultimul utilizator!");
        if (!window.confirm("Sigur ștergeți acest utilizator?")) return;

        const updated = users.filter(u => u.id !== id);
        try {
            await axios.post(`${API_BASE}/users`, updated);
            setUsers(updated);
            alert("Utilizator șters cu succes!");
        } catch (e) {
            console.error(e);
            alert("Eroare la ștergere: " + e.message);
        }
    };

    return (
        <div className="animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Utilizatori Sistem</h2>
                <button className="btn-primary" onClick={() => setShowAdd(!showAdd)} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <UserPlus size={18} /> Adaugă Utilizator
                </button>
            </div>

            {showAdd && (
                <div className="glass" style={{ padding: '25px', marginBottom: '30px', border: '1px solid var(--accent)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Utilizator Nou</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                        <input className="input-field" placeholder="Utilizator" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} />
                        <input className="input-field" type="password" placeholder="Parolă" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
                        <select className="input-field" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                            <option value="admin">Administrator</option>
                            <option value="operator">Operator</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button className="btn-primary" style={{ background: 'transparent', border: '1px solid #444' }} onClick={() => setShowAdd(false)}>Anulează</button>
                        <button className="btn-primary" onClick={handleAdd}>Salvează</button>
                    </div>
                </div>
            )}

            <div className="glass" style={{ padding: '0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-dim)', fontSize: '13px' }}>
                            <th style={{ padding: '15px 20px' }}>Utilizator</th>
                            <th style={{ padding: '15px 20px' }}>Rol</th>
                            <th style={{ padding: '15px 20px' }}>Status</th>
                            <th style={{ padding: '15px 20px', textAlign: 'right' }}>Acțiuni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} style={{ borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                                <td style={{ padding: '15px 20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Shield size={16} color="var(--accent)" />
                                        </div>
                                        {user.username}
                                    </div>
                                </td>
                                <td style={{ padding: '15px 20px', fontSize: '13px' }}>
                                    <span style={{ padding: '4px 8px', borderRadius: '4px', background: user.role === 'admin' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.05)', color: user.role === 'admin' ? 'var(--accent)' : 'inherit' }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '15px 20px', fontSize: '13px', color: 'var(--success)' }}>Activ</td>
                                <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                                        <Key size={18} style={{ cursor: 'pointer', color: 'var(--text-dim)' }} />
                                        <Trash2 size={18} style={{ cursor: 'pointer', color: 'var(--danger)' }} onClick={() => handleDelete(user.id)} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
