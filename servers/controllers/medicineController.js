const pool = require("../db");

// ✅ ADD NEW MEDICINE
exports.addMedicine = async (req, res) => {
    try {
        const {
            name,
            batch_no,
            company,
            category,
            purchase_price,
            mrp,
            gst,
            quantity,
            manufacture_date,
            expiry_date,
            rack_no,
            barcode,
            content
        } = req.body;

        const query = `
      INSERT INTO medicines
      (name, batch_no, company, category, purchase_price, mrp, gst, quantity, manufacture_date, expiry_date, rack_no, barcode, content)
      VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, $13)
    `;

        const values = [
            name,
            batch_no,
            company,
            category,
            purchase_price,
            mrp,
            gst,
            quantity,
            manufacture_date,
            expiry_date,
            rack_no,
            barcode,
            content
        ];

        await pool.query(query, values);

        res.status(201).json({
            success: true,
            message: "Medicine added successfully",
        });

    } catch (error) {
        console.error("Add Medicine Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to add medicine: " + error.message,
        });
    }
};

// ✅ GET ALL MEDICINES
exports.getAllMedicines = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM medicines ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            total: result.rows.length,
            medicines: result.rows,
        });

    } catch (error) {
        console.error("Get Medicines Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to fetch medicines",
        });
    }
};

// ✅ UPDATE MEDICINE
exports.updateMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            batch_no,
            company,
            category,
            purchase_price,
            mrp,
            gst,
            quantity,
            manufacture_date,
            expiry_date,
            rack_no,
            barcode,
            content
        } = req.body;

        const query = `
      UPDATE medicines SET
      name=$1,
      batch_no=$2,
      company=$3,
      category=$4,
      purchase_price=$5,
      mrp=$6,
      gst=$7,
      quantity=$8,
      manufacture_date=$9,
      expiry_date=$10,
      rack_no=$11,
      barcode=$12,
      content=$13
      WHERE id=$14
    `;

        const values = [
            name,
            batch_no,
            company,
            category,
            purchase_price,
            mrp,
            gst,
            quantity,
            manufacture_date,
            expiry_date,
            rack_no,
            barcode,
            content,
            id,
        ];

        await pool.query(query, values);

        res.status(200).json({
            success: true,
            message: "Medicine updated successfully",
        });

    } catch (error) {
        console.error("Update Medicine Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to update medicine",
        });
    }
};

// ✅ DELETE MEDICINE
exports.deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query("DELETE FROM medicines WHERE id = $1", [id]);

        res.status(200).json({
            success: true,
            message: "Medicine deleted successfully",
        });

    } catch (error) {
        console.error("Delete Medicine Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to delete medicine",
        });
    }
};

// ✅ NEAR EXPIRY ALERT (Next 30 Days)
exports.getNearExpiryMedicines = async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT * FROM medicines
      WHERE expiry_date BETWEEN CURRENT_DATE
      AND CURRENT_DATE + INTERVAL '30 days'
      ORDER BY expiry_date ASC
    `);

        res.status(200).json({
            success: true,
            total: result.rows.length,
            medicines: result.rows,
        });

    } catch (error) {
        console.error("Near Expiry Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to get near-expiry medicines",
        });
    }
};

// ✅ LOW STOCK ALERT (Quantity <= 10)
exports.getLowStockMedicines = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM medicines WHERE quantity <= 10 ORDER BY quantity ASC"
        );

        res.status(200).json({
            success: true,
            total: result.rows.length,
            medicines: result.rows,
        });

    } catch (error) {
        console.error("Low Stock Error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to get low stock medicines",
        });
    }
};
