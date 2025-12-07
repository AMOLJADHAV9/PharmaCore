import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MedicineList() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [filter, setFilter] = useState("all"); // all, low_stock, near_expiry

  const fetchMedicines = async () => {
    const res = await axios.get("http://localhost:5000/api/medicine/all");
    setMedicines(res.data.medicines || []);
  };

  const deleteMedicine = async (id) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      await axios.delete(`http://localhost:5000/api/medicine/delete/${id}`);
      fetchMedicines();
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const isLowStock = (qty) => qty <= 10;
  const isNearExpiry = (expiryDate) => {
    const today = new Date();
    const exp = new Date(expiryDate);
    const diff = (exp - today) / (1000 * 60 * 60 * 24);
    return diff <= 30;
  };

  const filteredList = medicines.filter(m => {
    if (filter === "low_stock") return isLowStock(m.quantity);
    if (filter === "near_expiry") return isNearExpiry(m.expiry_date);
    return true;
  });

  const erpStyles = {
    container: { fontFamily: '"Segoe UI", Tahoma, sans-serif', fontSize: '13px', background: '#f0f0f0', height: '100vh', display: 'flex', flexDirection: 'column' },
    header: { background: '#004578', color: 'white', padding: '10px 15px', fontWeight: 'bold', fontSize: '16px', display: 'flex', justifyContent: 'space-between' },
    toolbar: { background: '#959da4ff', borderBottom: '1px solid #ccc', padding: '5px', display: 'flex', gap: '10px', alignItems: 'center' },
    toolBtn: { border: '1px solid transparent', background: 'transparent', padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' },
    filterSelect: { padding: '5px', borderRadius: '4px', border: '1px solid #ccc' },
    gridContainer: { flex: 1, overflow: 'auto', padding: '10px' },
    table: { width: '100%', borderCollapse: 'collapse', background: 'white', border: '1px solid #999' },
    th: { background: '#e1e1e1', border: '1px solid #999', padding: '6px', textAlign: 'left', position: 'sticky', top: 0, zIndex: 2 },
    td: { border: '1px solid #ccc', padding: '4px 6px' },
    cell: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
  };

  return (
    <div style={erpStyles.container}>
      <div style={erpStyles.header}>
        <span>📦 Inventory Master</span>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>✖</span>
      </div>

      <div style={erpStyles.toolbar}>
        <button style={erpStyles.toolBtn} onClick={() => navigate('/add-medicine')} title="Add New">➕ Add Medicine</button>
        <div style={{ width: '1px', height: '20px', background: '#ccc' }}></div>
        <label>Filter:</label>
        <select style={erpStyles.filterSelect} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Show All</option>
          <option value="low_stock">⚠️ Low Stock</option>
          <option value="near_expiry">📅 Near Expiry</option>
        </select>
        <div style={{ flex: 1 }}></div>
        <button style={erpStyles.toolBtn} onClick={fetchMedicines}>🔄 Refresh</button>
        <button style={erpStyles.toolBtn} onClick={() => window.print()}>🖨️ Print</button>
      </div>

      <div style={erpStyles.gridContainer}>
        <table style={erpStyles.table}>
          <thead>
            <tr>
              <th style={{ ...erpStyles.th, width: '40px' }}>#</th>
              <th style={erpStyles.th}>Name</th>
              <th style={erpStyles.th}>Batch</th>
              <th style={erpStyles.th}>Company</th>
              <th style={erpStyles.th}>Category</th>
              <th style={erpStyles.th}>Qty</th>
              <th style={erpStyles.th}>Expiry</th>
              <th style={erpStyles.th}>MRP</th>
              <th style={erpStyles.th}>Rack</th>
              <th style={erpStyles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.map((m, index) => (
              <tr key={m.id} style={{
                backgroundColor: isLowStock(m.quantity) ? '#fff5f5' : isNearExpiry(m.expiry_date) ? '#fffbed' : (index % 2 === 0 ? 'white' : '#f9f9f9'),
                color: isLowStock(m.quantity) ? 'red' : 'inherit'
              }}>
                <td style={{ ...erpStyles.td, textAlign: 'center' }}>{index + 1}</td>
                <td style={{ ...erpStyles.td, fontWeight: 'bold' }}>{m.name}</td>
                <td style={erpStyles.td}>{m.batch_no}</td>
                <td style={erpStyles.td}>{m.company}</td>
                <td style={erpStyles.td}>{m.category || '-'}</td>
                <td style={{ ...erpStyles.td, fontWeight: 'bold', color: isLowStock(m.quantity) ? 'red' : 'green' }}>{m.quantity}</td>
                <td style={erpStyles.td}>{new Date(m.expiry_date).toLocaleDateString()}</td>
                <td style={erpStyles.td}>{m.mrp}</td>
                <td style={erpStyles.td}>{m.rack_no || '-'}</td>
                <td style={{ ...erpStyles.td, textAlign: 'center' }}>
                  <button onClick={() => deleteMedicine(m.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'red', fontWeight: 'bold' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredList.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>No records found</div>}
      </div>
    </div>
  );
}

export default MedicineList;
