import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddMedicine() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "", batch_no: "", company: "", category: "", content: "",
        purchase_price: "", mrp: "", gst: "", quantity: "",
        manufacture_date: "", expiry_date: "", rack_no: "", barcode: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post("http://localhost:5000/api/medicine/add", form);
            alert("✅ Medicine Added Successfully");
            navigate("/medicine-list");
        } catch (error) {
            alert("❌ " + (error.response?.data?.error || "Failed to add medicine"));
        }
    };

    // ERP Styles
    const erpStyles = {
        container: { fontFamily: '"Segoe UI", Tahoma, sans-serif', fontSize: '13px', background: '#f0f0f0', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
        header: { background: '#004578', color: 'white', padding: '10px 15px', fontWeight: 'bold', fontSize: '16px', display: 'flex', justifyContent: 'space-between' },
        toolbar: { background: '#979fa6ff', borderBottom: '1px solid #ccc', padding: '5px', display: 'flex', gap: '10px' },
        toolBtn: { border: '1px solid transparent', background: 'transparent', padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' },
        formContainer: { padding: '20px', flex: 1, overflowY: 'auto' },
        fieldset: { background: 'white', border: '1px solid #ccc', padding: '15px', marginBottom: '20px', borderRadius: '4px' },
        legend: { color: '#0066cc', fontWeight: 'bold', padding: '0 5px' },
        row: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '10px' },
        inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
        label: { fontWeight: 'bold', color: '#444', fontSize: '12px' },
        input: { padding: '5px', border: '1px solid #999', fontSize: '13px', width: '100%' }
    };

    return (
        <div style={erpStyles.container}>
            <div style={erpStyles.header}>
                <span>💊 Product Entry Master</span>
                <span style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>✖</span>
            </div>

            <div style={erpStyles.toolbar}>
                <button style={erpStyles.toolBtn} onClick={handleSubmit} title="Save">💾 Save</button>
                <button style={erpStyles.toolBtn} onClick={() => setForm({})} title="Clear">🧹 Clear</button>
                <button style={erpStyles.toolBtn} onClick={() => navigate('/medicine-list')} title="List">📋 View List</button>
                <button style={erpStyles.toolBtn} onClick={() => navigate('/dashboard')} title="Exit">🚪 Exit</button>
            </div>

            <div style={erpStyles.formContainer}>
                <fieldset style={erpStyles.fieldset}>
                    <legend style={erpStyles.legend}>General Information</legend>
                    <div style={erpStyles.row}>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Medicine Name *</label>
                            <input style={erpStyles.input} name="name" value={form.name} onChange={handleChange} required autoFocus />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Company Name</label>
                            <input style={erpStyles.input} name="company" value={form.company} onChange={handleChange} />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Category</label>
                            <input style={erpStyles.input} name="category" value={form.category} onChange={handleChange} placeholder="Tablet/Syrup" />
                        </div>
                    </div>
                    <div style={erpStyles.row}>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Batch No *</label>
                            <input style={erpStyles.input} name="batch_no" value={form.batch_no} onChange={handleChange} required />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Barcode / SKU</label>
                            <input style={erpStyles.input} name="barcode" value={form.barcode} onChange={handleChange} />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Medicine Content</label>
                            <input style={erpStyles.input} name="content" value={form.content} onChange={handleChange} placeholder="e.g. Paracetamol 500mg" />
                        </div>
                    </div>
                </fieldset>

                <fieldset style={erpStyles.fieldset}>
                    <legend style={erpStyles.legend}>Pricing & Taxes</legend>
                    <div style={erpStyles.row}>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Purchase Price</label>
                            <input type="number" style={erpStyles.input} name="purchase_price" value={form.purchase_price} onChange={handleChange} />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>MRP</label>
                            <input type="number" style={erpStyles.input} name="mrp" value={form.mrp} onChange={handleChange} />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>GST %</label>
                            <input type="number" style={erpStyles.input} name="gst" value={form.gst} onChange={handleChange} />
                        </div>
                    </div>
                </fieldset>

                <fieldset style={erpStyles.fieldset}>
                    <legend style={erpStyles.legend}>Stock & Expiry</legend>
                    <div style={erpStyles.row}>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Opening Quantity *</label>
                            <input type="number" style={erpStyles.input} name="quantity" value={form.quantity} onChange={handleChange} required />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Rack No</label>
                            <input style={erpStyles.input} name="rack_no" value={form.rack_no} onChange={handleChange} />
                        </div>
                    </div>
                    <div style={erpStyles.row}>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Manufacture Date</label>
                            <input type="date" style={erpStyles.input} name="manufacture_date" value={form.manufacture_date} onChange={handleChange} />
                        </div>
                        <div style={erpStyles.inputGroup}>
                            <label style={erpStyles.label}>Expiry Date *</label>
                            <input type="date" style={erpStyles.input} name="expiry_date" value={form.expiry_date} onChange={handleChange} required />
                        </div>
                    </div>
                </fieldset>
            </div>
        </div>
    );
}

export default AddMedicine;
