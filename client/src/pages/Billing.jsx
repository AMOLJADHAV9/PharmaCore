import { useEffect, useState, useRef } from "react";
import axios from "axios";

function Billing() {
    const [medicines, setMedicines] = useState([]);
    const [cart, setCart] = useState([]);
    const [customer, setCustomer] = useState({ name: "", mobile: "", address: "" });
    const [searchTerm, setSearchTerm] = useState("");
    const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
    const [isReturnMode, setIsReturnMode] = useState(false);

    // Refs for keyboard shortcuts
    const searchInputRef = useRef(null);

    useEffect(() => {
        fetchMedicines();
    }, []);

    // Keyboard Shortcuts Listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            // F2: Focus Search
            if (e.key === "F2") {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            // F4: Toggle Return Mode
            if (e.key === "F4") {
                e.preventDefault();
                setIsReturnMode(prev => !prev);
            }
            // Ctrl + S:  & Print
            if (e.ctrlKey && (e.key === "s" || e.key === "S")) {
                e.preventDefault();
                createBill('paid');
            }
            // Ctrl + D: Save Draft
            if (e.ctrlKey && (e.key === "d" || e.key === "D")) {
                e.preventDefault();
                createBill('draft');
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [cart, customer, billDate, isReturnMode]); // Dependencies needed for createBill context if closure issues arise

    const fetchMedicines = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/medicine/all");
            setMedicines(res.data.medicines || []);
        } catch (err) { console.error(err); }
    };

    const [filteredMedicines, setFilteredMedicines] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    // Search Logic
    useEffect(() => {
        if (searchTerm.length > 0) {
            const matches = medicines.filter(m =>
                m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                m.company.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredMedicines(matches);
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    }, [searchTerm, medicines]);

    const selectMedicine = (med) => {
        addToCart(med);
        setSearchTerm("");
        setShowSuggestions(false);
    };

    const addToCart = (med) => {
        const exists = cart.find((item) => item.id === med.id);
        if (exists) {
            alert("Item already in list. Update quantity.");
        } else {
            const defaultQty = isReturnMode ? -1 : 1;
            setCart([...cart, {
                ...med,
                qty: defaultQty,
                rate: parseFloat(med.mrp) || 0,
                discount: 0,
                tax: parseFloat(med.gst) || 0,
                total: (parseFloat(med.mrp) || 0) * defaultQty
            }]);
        }
    };

    const updateRow = (id, field, value) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: parseFloat(value) || 0 };
                const base = updatedItem.rate * updatedItem.qty;
                const net = base - (base * updatedItem.discount / 100);
                const taxAmt = net * (updatedItem.tax / 100);
                updatedItem.total = net + taxAmt;
                return updatedItem;
            }
            return item;
        }));
    };

    const total = cart.reduce((sum, i) => sum + (i.total || 0), 0);
    const grandTotal = total;

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const createBill = async (status = 'paid') => {
        if (!customer.name || cart.length === 0) {
            alert("⚠️ Missing Information: Customer Name or Items.");
            return;
        }
        try {
            const res = await axios.post("http://localhost:5000/api/bill/create", {
                customer_name: customer.name,
                customer_mobile: customer.mobile,
                customer_address: customer.address,
                doctor_name: customer.doctor_name,
                hospital_name: customer.hospital_name,
                bill_date: billDate,
                cart, total, gst: 0, grand_total: grandTotal, status
            });
            alert(res.data.message);

            if (status === 'paid' && res.data.billId) {
                printInvoice(res.data.billId, {
                    ...customer,
                    bill_date: billDate,
                    id: res.data.billId,
                    cart, grandTotal
                });
            }

            setCart([]);
            setCustomer({ name: "", mobile: "", address: "", doctor_name: "", hospital_name: "" });
            setIsReturnMode(false);
            fetchMedicines();
        } catch (error) {
            alert("❌ Transaction Failed");
            console.error(error);
        }
    };

    const printInvoice = (billId, data) => {
        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Invoice #${billId}</title>
                    <style>
                        body { font-family: 'Segoe UI', sans-serif; padding: 20px; }
                        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
                        .store-name { font-size: 24px; font-weight: bold; color: #004578; }
                        .meta { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 14px; }
                        .customer-details { border: 1px solid #ccc; padding: 10px; margin-bottom: 20px; background: #f9f9f9; }
                        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                        th { border-bottom: 2px solid #333; text-align: left; padding: 8px; font-size: 13px; }
                        td { border-bottom: 1px solid #ddd; padding: 8px; font-size: 13px; }
                        .total-row { font-weight: bold; font-size: 16px; text-align: right; margin-top: 10px; }
                        .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #666; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="store-name">🏥 PharmaLit ERP</div>
                        <div>123, Health Street, Medicity - 400001</div>
                        <div>Phone: +91 98765 43210</div>
                    </div>
                    
                    <div class="meta">
                        <div><strong>Invoice #:</strong> ${billId}</div>
                        <div><strong>Date:</strong> ${new Date(data.bill_date).toLocaleDateString()}</div>
                    </div>

                    <div class="customer-details">
                        <strong>Customer:</strong> ${data.name} (${data.mobile})<br>
                        <strong>Address:</strong> ${data.address || '-'}<br>
                        <strong>Doctor:</strong> ${data.doctor_name || '-'} | <strong>Hospital:</strong> ${data.hospital_name || '-'}
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Medicine</th>
                                <th>Batch</th>
                                <th>Exp</th>
                                <th style="text-align:right">Qty</th>
                                <th style="text-align:right">Price</th>
                                <th style="text-align:right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.cart.map((item, index) => `
                                <tr>
                                    <td>${index + 1}</td>
                                    <td>${item.name}<br><small style="color:#666">${item.company}</small></td>
                                    <td>${item.batch_no}</td>
                                    <td>${new Date(item.expiry_date).toLocaleDateString()}</td>
                                    <td style="text-align:right">${item.qty}</td>
                                    <td style="text-align:right">${item.mrp}</td>
                                    <td style="text-align:right">${item.total}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    <div class="total-row">
                        Grand Total: ₹${data.grandTotal}
                    </div>

                    <div class="footer">
                        <p>Thank you for your business!</p>
                        <p>Get Well Soon! 💊</p>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    // --- STYLES ---
    const erpStyles = {
        container: { fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif', fontSize: '13px', background: '#f0f0f0', height: '100vh', display: 'flex', flexDirection: 'column' },
        menuBar: { display: 'flex', background: '#e0e0e0', borderBottom: '1px solid #999', padding: '2px 5px' },
        menuItem: { padding: '2px 10px', cursor: 'pointer', border: '1px solid transparent', color: '#000' },
        actionBar: { display: 'flex', alignItems: 'center', background: 'black', borderBottom: '1px solid #ccc', padding: '5px' },
        actionBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid transparent', background: 'transparent', color: 'white', padding: '5px', minWidth: '60px', cursor: 'pointer', fontSize: '11px' },
        actionIcon: { fontSize: '20px', marginBottom: '2px' },
        mainContent: { flex: 1, padding: '10px', overflowY: 'auto' },
        fieldset: { border: '1px solid #ccc', padding: '10px', background: '#fff', marginBottom: '10px' },
        legend: { padding: '0 5px', color: '#0066cc', fontWeight: 'bold' },
        inputGroup: { display: 'flex', alignItems: 'center', marginBottom: '5px' },
        label: { width: '100px', textAlign: 'right', paddingRight: '10px', color: '#333' },
        input: { padding: '3px', border: '1px solid #999', width: '200px', fontSize: '13px' },
        gridContainer: { border: '1px solid #999', background: '#fff', height: '400px', overflow: 'auto' },
        table: { width: '100%', borderCollapse: 'collapse', fontSize: '12px' },
        th: { background: '#e1e1e1', border: '1px solid #999', padding: '4px', textAlign: 'center', fontWeight: 'normal', color: '#333', position: 'sticky', top: 0 },
        td: { border: '1px solid #ccc', padding: '2px 4px' },
        cellInput: { width: '100%', border: 'none', background: 'transparent', textAlign: 'right', outline: 'none' },
        statusBar: { background: '#0078d7', color: 'white', padding: '5px 10px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold' }
    };

    return (
        <div style={erpStyles.container}>
            {/* TOP MENU BAR */}
            <div style={erpStyles.menuBar}>
                {['File', 'Home', 'View', 'History', 'Review', 'Options', 'Reports', 'Master Data', 'Help'].map(item => (
                    <div key={item} style={erpStyles.menuItem} className="menu-hover">{item}</div>
                ))}
            </div>

            {/* ACTION TOOLBAR */}
            <div style={erpStyles.actionBar}>
                <button style={erpStyles.actionBtn} onClick={() => createBill('paid')} title="Ctrl+S">
                    <span style={erpStyles.actionIcon}>💾</span> Save & Print
                </button>
                <div style={{ width: '1px', height: '30px', background: '#555', margin: '0 5px' }}></div>
                <button style={erpStyles.actionBtn} onClick={() => createBill('draft')} title="Ctrl+D">
                    <span style={erpStyles.actionIcon}>📝</span> Save Draft
                </button>
                <button style={erpStyles.actionBtn} onClick={() => setIsReturnMode(!isReturnMode)} title="F4">
                    <span style={erpStyles.actionIcon}>{isReturnMode ? '↩️' : '🛒'}</span> {isReturnMode ? 'Exit Return' : 'Return Mode'}
                </button>
                <button style={erpStyles.actionBtn} onClick={() => setCart([])}>
                    <span style={erpStyles.actionIcon}>🗑️</span> Clear
                </button>
                <div style={{ flex: 1 }}></div>
                <div style={{ color: isReturnMode ? 'red' : 'white', fontWeight: 'bold', border: isReturnMode ? '2px solid red' : 'none', padding: '2px 10px' }}>
                    {isReturnMode ? 'MODE: RETURN / REFUND' : 'MODE: BILLING'}
                </div>
            </div>

            <div style={erpStyles.mainContent}>
                {/* CUSTOMER & INVOICE DETAILS */}
                <fieldset style={erpStyles.fieldset}>
                    <legend style={erpStyles.legend}>Customer & Invoice Details</legend>
                    <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
                        <div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Name:</label>
                                <input style={erpStyles.input} value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} autoFocus />
                            </div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Address:</label>
                                <input style={{ ...erpStyles.input, width: '300px' }} value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })} />
                            </div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Doctor:</label>
                                <input style={erpStyles.input} value={customer.doctor_name || ''} onChange={e => setCustomer({ ...customer, doctor_name: e.target.value })} placeholder="Dr. Name" />
                            </div>
                        </div>
                        <div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Mobile:</label>
                                <input style={erpStyles.input} value={customer.mobile} onChange={e => setCustomer({ ...customer, mobile: e.target.value })} />
                            </div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Bill Date:</label>
                                <input type="date" style={erpStyles.input} value={billDate} onChange={e => setBillDate(e.target.value)} />
                            </div>
                            <div style={erpStyles.inputGroup}>
                                <label style={erpStyles.label}>Hospital:</label>
                                <input style={erpStyles.input} value={customer.hospital_name || ''} onChange={e => setCustomer({ ...customer, hospital_name: e.target.value })} placeholder="Hospital Name" />
                            </div>
                        </div>
                    </div>
                </fieldset>

                {/* SEARCH AREA */}
                <fieldset style={{ ...erpStyles.fieldset, padding: '5px', background: '#eef' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Find Medicine (F2):</label>
                        <div style={{ position: 'relative', flex: 1 }}>
                            <input
                                ref={searchInputRef}
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                placeholder="Start typing to search..."
                                style={{ width: '100%', padding: '5px', border: '1px solid #0078d7' }}
                            />
                            {showSuggestions && (
                                <div style={{ position: 'absolute', top: '100%', left: 0, width: '100%', maxHeight: '200px', overflowY: 'auto', background: 'white', border: '1px solid #999', zIndex: 100 }}>
                                    {filteredMedicines.map(m => (
                                        <div key={m.id} onClick={() => selectMedicine(m)} style={{ padding: '4px', borderBottom: '1px solid #eee', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }} className="hover-bg">
                                            <span>{m.name} - {m.company}</span>
                                            <span>MRP: {m.mrp} | Stock: {m.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </fieldset>

                {/* DATA GRID */}
                <div style={erpStyles.gridContainer}>
                    <table style={erpStyles.table}>
                        <thead>
                            <tr>
                                <th style={{ ...erpStyles.th, width: '40px' }}>#</th>
                                <th style={{ ...erpStyles.th, textAlign: 'left' }}>Description of Goods</th>
                                <th style={erpStyles.th}>Batch</th>
                                <th style={erpStyles.th}>Expiry</th>
                                <th style={erpStyles.th}>Qty</th>
                                <th style={erpStyles.th}>Rate</th>
                                <th style={erpStyles.th}>Disc%</th>
                                <th style={erpStyles.th}>Tax%</th>
                                <th style={erpStyles.th}>Amount</th>
                                <th style={{ ...erpStyles.th, width: '50px' }}>Act</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.map((item, index) => (
                                <tr key={item.id} style={{ background: index % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                                    <td style={{ ...erpStyles.td, textAlign: 'center' }}>{index + 1}</td>
                                    <td style={erpStyles.td}>{item.name} <span style={{ color: '#666', fontSize: '11px' }}>({item.company})</span></td>
                                    <td style={{ ...erpStyles.td, textAlign: 'center' }}>{item.batch_no}</td>
                                    <td style={{ ...erpStyles.td, textAlign: 'center' }}>{item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}</td>
                                    <td style={erpStyles.td}>
                                        <input type="number" style={{ ...erpStyles.cellInput, textAlign: 'center', color: item.qty < 0 ? 'red' : 'inherit', fontWeight: 'bold' }}
                                            value={item.qty}
                                            onChange={e => updateRow(item.id, 'qty', e.target.value)}
                                        />
                                    </td>
                                    <td style={erpStyles.td}>
                                        <input type="number" style={erpStyles.cellInput} value={item.rate} onChange={e => updateRow(item.id, 'rate', e.target.value)} />
                                    </td>
                                    <td style={erpStyles.td}>
                                        <input type="number" style={erpStyles.cellInput} value={item.discount} onChange={e => updateRow(item.id, 'discount', e.target.value)} />
                                    </td>
                                    <td style={erpStyles.td}>
                                        <input type="number" style={erpStyles.cellInput} value={item.tax} onChange={e => updateRow(item.id, 'tax', e.target.value)} />
                                    </td>
                                    <td style={{ ...erpStyles.td, textAlign: 'right', fontWeight: 'bold' }}>
                                        {item.total.toFixed(2)}
                                    </td>
                                    <td style={{ ...erpStyles.td, textAlign: 'center' }}>
                                        <button onClick={() => removeFromCart(item.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'red' }}>✖</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {cart.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>List is Empty</div>}
                </div>
            </div>

            {/* STATUS BAR */}
            <div style={erpStyles.statusBar}>
                <div>Status: {isReturnMode ? 'RETURN MODE ON' : 'Ready'} | Items: {cart.length}</div>
                <div>GRAND TOTAL: ₹ {grandTotal.toFixed(2)}</div>
            </div>

            <style>{`
                .menu-hover:hover { background: #cce8ff; border: 1px solid #99d1ff; }
                .hover-bg:hover { background: #eef; }
                input:focus { background: #feffff; border-color: #0078d7 !important; outline: 1px solid #0078d7; }
                button:hover { background: #e1e1e1 !important; border: 1px solid #aaa !important; }
            `}</style>
        </div>
    );
}

export default Billing;
