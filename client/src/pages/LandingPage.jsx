import { useNavigate } from "react-router-dom";

function LandingPage() {
    const navigate = useNavigate();

    const styles = {
        container: { fontFamily: '"Segoe UI", sans-serif', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
        nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 50px', background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
        logo: { fontSize: '24px', fontWeight: 'bold', color: '#004578', display: 'flex', alignItems: 'center', gap: '10px' },
        navLinks: { display: 'flex', gap: '20px' },
        btnPromise: { padding: '10px 20px', borderRadius: '5px', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
        loginBtn: { background: '#004578', color: 'white' },
        hero: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', padding: '50px', textAlign: 'center' },
        heroContent: { maxWidth: '800px' },
        title: { fontSize: '48px', color: '#333', marginBottom: '20px' },
        subtitle: { fontSize: '20px', color: '#666', marginBottom: '40px', lineHeight: '1.6' },
        ctaBtn: { padding: '15px 40px', fontSize: '18px', background: '#0078d7', color: 'white', border: 'none', borderRadius: '30px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,120,215,0.3)', transition: 'transform 0.2s' },
        features: { display: 'flex', gap: '30px', justifyContent: 'center', padding: '60px 20px', background: 'white' },
        featureCard: { padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'center', width: '250px', border: '1px solid #eee' },
        icon: { fontSize: '40px', marginBottom: '15px', color: '#004578' },
        footer: { padding: '20px', background: '#333', color: 'white', textAlign: 'center', fontSize: '14px' }
    };

    return (
        <div style={styles.container}>
            <nav style={styles.nav}>
                <div style={styles.logo}>🏥 PharmaLit ERP</div>
                <div style={styles.navLinks}>
                    <button
                        style={{ ...styles.btnPromise, ...styles.loginBtn }}
                        onClick={() => navigate('/login')}
                    >
                        Login to Portal
                    </button>
                </div>
            </nav>

            <div style={styles.hero}>
                <div style={styles.heroContent}>
                    <h1 style={styles.title}>Manage Your Pharmacy with Precision</h1>
                    <p style={styles.subtitle}>
                        The complete ERP solution for modern pharmacies. <br />
                        Handle Billing, Inventory, and Analytics all in one place.
                    </p>
                    <button
                        style={styles.ctaBtn}
                        onClick={() => navigate('/login')}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        Get Started Now
                    </button>
                </div>
            </div>

            <div style={styles.features}>
                <div style={styles.featureCard}>
                    <div style={styles.icon}>⚡</div>
                    <h3>Fast Billing</h3>
                    <p>Generate GST invoices in seconds with our optimized POS.</p>
                </div>
                <div style={styles.featureCard}>
                    <div style={styles.icon}>📦</div>
                    <h3>Smart Inventory</h3>
                    <p>Track stock, expiry, and batches automatically.</p>
                </div>
                <div style={styles.featureCard}>
                    <div style={styles.icon}>📊</div>
                    <h3>Analytics</h3>
                    <p>Insightful reports to grow your business.</p>
                </div>
            </div>

            <div style={styles.footer}>
                © 2025 PharmaLit ERP System. All rights reserved.
            </div>
        </div>
    );
}

export default LandingPage;
