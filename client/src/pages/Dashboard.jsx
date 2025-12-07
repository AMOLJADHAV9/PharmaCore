import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState({ name: "User" });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Failed to parse user data");
            }
        }
    }, []);

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to sign out?")) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
        }
    };

    const modules = [
        { title: "Billing / POS", icon: "🧾", path: "/billing", color: "#0078d7" },
        { title: "Inventory", icon: "📦", path: "/medicine-list", color: "#28a745" },
        { title: "Add Medicine", icon: "💊", path: "/add-medicine", color: "#fd7e14" },
        { title: "History / Reports", icon: "📊", path: "/billing-history", color: "#6c757d" },
    ];

    const styles = {
        container: { height: '100vh', display: 'flex', flexDirection: 'column', background: '#f0f2f5', fontFamily: '"Segoe UI", Tahoma, sans-serif' },
        header: { background: '#004578', color: 'white', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' },
        brand: { fontSize: '20px', fontWeight: 'bold' },
        userInfo: { display: 'flex', alignItems: 'center', gap: '20px' },
        userText: { fontSize: '14px' },
        logoutBtn: { background: '#dc3545', border: 'none', color: 'white', padding: '5px 15px', cursor: 'pointer', borderRadius: '4px', fontSize: '13px' },
        workspace: { flex: 1, padding: '40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '30px', alignContent: 'start' },
        tile: { background: 'white', height: '180px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', cursor: 'pointer', borderRadius: '8px', transition: 'transform 0.2s, box-shadow 0.2s', border: '1px solid #ddd' },
        tileIcon: { fontSize: '50px', marginBottom: '15px' },
        tileText: { fontSize: '18px', fontWeight: 'bold', color: '#444' },
        statusBar: { background: '#e1e1e1', padding: '5px 20px', fontSize: '12px', color: '#555', borderTop: '1px solid #ccc' }
    };

    return (
        <div style={styles.container}>
            {/* HERADER */}
            <div style={styles.header}>
                <div style={styles.brand}>🏥 PharmaLit ERP</div>
                <div style={styles.userInfo}>
                    <div style={styles.userText}>Welcome, <strong>{user.name}</strong></div>
                    <button style={styles.logoutBtn} onClick={handleLogout}>Sign Out</button>
                </div>
            </div>

            {/* WORKSPACE */}
            <div style={styles.workspace}>
                {modules.map((mod, index) => (
                    <div
                        key={index}
                        style={{ ...styles.tile, borderTop: `4px solid ${mod.color}` }}
                        onClick={() => mod.path !== '#' && navigate(mod.path)}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 8px 15px rgba(0,0,0,0.2)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)'; }}
                    >
                        <div style={{ ...styles.tileIcon, color: mod.color }}>{mod.icon}</div>
                        <div style={styles.tileText}>{mod.title}</div>
                    </div>
                ))}
            </div>

            {/* STATUS BAR */}
            <div style={styles.statusBar}>
                System Status: Ready | Connected to {window.location.hostname}
            </div>
        </div>
    );
}

export default Dashboard;
