import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function BillingHistory() {
    const navigate = useNavigate();
    const [bills, setBills] = useState([]);
    const [selectedBill, setSelectedBill] = useState(null);
    const [billItems, setBillItems] = useState([]);

    const fetchBills = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/bill/all");
            setBills(res.data || []);
        } catch (error) {
            console.error("Failed to fetch bills", error);
        }
    };

    const handleViewBill = async (bill) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/bill/get/${bill.id}`);
            setBillItems(res.data || []);
            setSelectedBill(bill);
        } catch (error) {
            alert("Failed to details");
        }
    };

    const closeModal = () => {
        setSelectedBill(null);
        setBillItems([]);
    };

    useEffect(() => {
        fetchBills();
    }, []);

    const erpStyles = {
        container: { fontFamily: '"Segoe UI", Tahoma, sans-serif', fontSize: '13px', background: '#f0f0f0', height: '100vh', display: 'flex', flexDirection: 'column' },
        header: { background: '#004578', color: 'white', padding: '10px 15px', fontWeight: 'bold', fontSize: '16px', display: 'flex', justifyContent: 'space-between' },
        toolbar: { background: '#979fa6', borderBottom: '1px solid #ccc', padding: '5px', display: 'flex', gap: '10px', alignItems: 'center' },
        toolBtn: { border: '1px solid transparent', background: 'transparent', padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' },
        gridContainer: { flex: 1, overflow: 'auto', padding: '10px' },
        table: { width: '100%', borderCollapse: 'collapse', background: 'white', border: '1px solid #999' },
        th: { background: '#e1e1e1', border: '1px solid #999', padding: '6px', textAlign: 'left', position: 'sticky', top: 0, zIndex: 2 },
        td: { border: '1px solid #ccc', padding: '4px 6px' },
        modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
        modalContent: { background: 'white', width: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 8px rgba(0,0,0,0.2)', border: '1px solid #999' },
        modalHeader: { background: '#004578', color: 'white', padding: '10px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' },
        modalBody: { padding: '15px', overflowY: 'auto' },
        modalFooter: { padding: '10px', borderTop: '1px solid #ccc', textAlign: 'right', background: '#f5f5f5' }
    };

    return (
        <div style={erpStyles.container}>
            <div style={erpStyles.header}>
                <span>📜 Billing History</span>
                <span style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>✖</span>
            </div>

            <div style={erpStyles.toolbar}>
                <button style={erpStyles.toolBtn} onClick={() => navigate('/billing')} title="New Bill">➕ New Bill</button>
                <div style={{ width: '1px', height: '20px', background: '#555' }}></div>
                <button style={erpStyles.toolBtn} onClick={fetchBills}>🔄 Refresh</button>
                <button style={erpStyles.toolBtn} onClick={() => window.print()}>🖨️ Print List</button>
            </div>

            <div style={erpStyles.gridContainer}>
                <table style={erpStyles.table}>
                    <thead>
                        <tr>
                            <th style={{ ...erpStyles.th, width: '60px' }}>Bill #</th>
                            <th style={erpStyles.th}>Date</th>
                            <th style={erpStyles.th}>Customer Name</th>
                            <th style={erpStyles.th}>Mobile</th>
                            <th style={erpStyles.th}>Address</th>
                            <th style={erpStyles.th}>Total</th>
                            <th style={erpStyles.th}>Status</th>
                            <th style={erpStyles.th}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bills.map((bill) => (
                            <tr key={bill.id} style={{ background: bill.status === 'draft' ? '#fff3cd' : 'white' }}>
                                <td style={{ ...erpStyles.td, textAlign: 'center' }}>{bill.id}</td>
                                <td style={erpStyles.td}>{new Date(bill.bill_date).toLocaleDateString()}</td>
                                <td style={{ ...erpStyles.td, fontWeight: 'bold' }}>{bill.customer_name}</td>
                                <td style={erpStyles.td}>{bill.customer_mobile}</td>
                                <td style={erpStyles.td}>{bill.customer_address}</td>
                                <td style={{ ...erpStyles.td, fontWeight: 'bold', textAlign: 'right' }}>₹{bill.grand_total}</td>
                                <td style={{ ...erpStyles.td, textAlign: 'center', color: bill.status === 'draft' ? '#856404' : 'green', fontWeight: 'bold' }}>
                                    {bill.status.toUpperCase()}
                                </td>
                                <td style={{ ...erpStyles.td, textAlign: 'center' }}>
                                    <button
                                        onClick={() => handleViewBill(bill)}
                                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '16px' }}
                                        title="View Details"
                                    >
                                        👁️
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {bills.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>No bills found</div>}
            </div>

            {/* MODAL */}
            {selectedBill && (
                <div style={erpStyles.modalOverlay}>
                    <div style={erpStyles.modalContent}>
                        <div style={erpStyles.modalHeader}>
                            <span>Invoice #{selectedBill.id} - Details</span>
                            <span style={{ cursor: 'pointer' }} onClick={closeModal}>✖</span>
                        </div>
                        <div style={erpStyles.modalBody}>
                            <p><strong>Customer:</strong> {selectedBill.customer_name} ({selectedBill.customer_mobile})</p>
                            <p><strong>Doctor:</strong> {selectedBill.doctor_name || '-'} | <strong>Hospital:</strong> {selectedBill.hospital_name || '-'}</p>
                            <p><strong>Date:</strong> {new Date(selectedBill.bill_date).toLocaleDateString()}</p>
                            <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid #eee' }} />
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                <thead>
                                    <tr style={{ background: '#f5f5f5' }}>
                                        <th style={{ padding: '5px', textAlign: 'left', borderBottom: '1px solid #ccc' }}>Medicine</th>
                                        <th style={{ padding: '5px', textAlign: 'right', borderBottom: '1px solid #ccc' }}>Qty</th>
                                        <th style={{ padding: '5px', textAlign: 'right', borderBottom: '1px solid #ccc' }}>Price</th>
                                        <th style={{ padding: '5px', textAlign: 'right', borderBottom: '1px solid #ccc' }}>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {billItems.map((item, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '5px' }}>{item.medicine_name} <small style={{ color: '#666' }}>({item.company})</small></td>
                                            <td style={{ padding: '5px', textAlign: 'right' }}>{item.quantity}</td>
                                            <td style={{ padding: '5px', textAlign: 'right' }}>{item.price}</td>
                                            <td style={{ padding: '5px', textAlign: 'right', fontWeight: 'bold' }}>{item.total}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div style={{ textAlign: 'right', marginTop: '15px', fontSize: '14px', fontWeight: 'bold' }}>
                                Grand Total: ₹{selectedBill.grand_total}
                            </div>
                        </div>
                        <div style={erpStyles.modalFooter}>
                            <button onClick={closeModal} style={{ padding: '5px 15px', cursor: 'pointer' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BillingHistory;
