import React, { useState, useEffect } from 'react';
import { Layers, Plus, Check } from 'lucide-react';
import axios from 'axios';
import API_BASE from '../../config';

export default function DetectionModules() {
    const [modules, setModules] = useState([]);
    const [activeModule, setActiveModule] = useState("ai_small");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const res = await axios.get(`${API_BASE}/modules`);
            setModules(res.data);

            const activeRes = await axios.get(`${API_BASE}/modules/active`);
            if (activeRes.data.module) setActiveModule(activeRes.data.module);
        } catch (e) { console.error("Load Modules Error", e); }
    };

    const handleActivate = async (m) => {
        setLoading(true);
        try {
            await axios.post(`${API_BASE}/modules/active`, { module: m });
            setActiveModule(m);
            alert(`Modulo ${m} activat cu succes!`);
        } catch (e) { alert("Eroare activare: " + e.message); }
        setLoading(false);
    };

    return (
        <div>
            <h2 style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
                <Layers size={24} /> Moduri Detective (AI Modules)
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 20 }}>
                {modules.map(m => (
                    <div key={m} className="glass" style={{ padding: 20, border: activeModule === m ? "2px solid var(--accent)" : "1px solid #444", borderRadius: 8, position: "relative" }}>
                        <h3 style={{ margin: "0 0 10px 0" }}>{m.toUpperCase()}</h3>
                        <p style={{ color: "var(--text-dim)", fontSize: 13, marginBottom: 15 }}>Modul detecție bazat pe Python.</p>

                        {activeModule === m ? (
                            <div style={{ color: "var(--success)", display: "flex", alignItems: "center", gap: 5, fontWeight: "bold" }}>
                                <Check size={16} /> ACTIV
                            </div>
                        ) : (
                            <button
                                onClick={() => handleActivate(m)}
                                disabled={loading}
                                style={{
                                    width: "100%", padding: "8px",
                                    background: "#333", color: "#fff",
                                    border: "none", borderRadius: 4, cursor: "pointer"
                                }}
                            >
                                Activează
                            </button>
                        )}
                    </div>
                ))}

                {/* Add New Placeholder */}
                <div className="glass" style={{ padding: 20, border: "1px dashed #666", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 0.7, cursor: "pointer" }}>
                    <Plus size={32} color="#666" />
                    <div style={{ marginTop: 10, color: "#888" }}>Adaugă Modul Nou</div>
                </div>
            </div>
        </div>
    );
}
