const pool = require("../db");
const { Pool } = require("pg");

// ✅ CREATE BILL + REDUCE STOCK
// ✅ CREATE BILL + REDUCE STOCK
exports.createBill = async (req, res) => {
  const { customer_name, customer_mobile, customer_address, doctor_name, hospital_name, bill_date, cart, gst, total, grand_total, status } = req.body;

  // Default status to 'paid' if not provided
  const billStatus = status || 'paid';
  const finalDate = bill_date || new Date();

  try {
    // ✅ 1. Insert Bill
    const billResult = await pool.query(
      `INSERT INTO bills (customer_name, customer_mobile, customer_address, doctor_name, hospital_name, bill_date, total_amount, gst, grand_total, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [customer_name, customer_mobile, customer_address, doctor_name, hospital_name, finalDate, total, gst, grand_total, billStatus]
    );

    const billId = billResult.rows[0].id;

    // ✅ 2. Insert Bill Items & Reduce Stock
    for (let item of cart) {
      // Insert bill items
      await pool.query(
        `INSERT INTO bill_items (bill_id, medicine_id, quantity, price, total)
         VALUES ($1,$2,$3,$4,$5)`,
        [billId, item.id, item.qty, item.mrp, item.total]
      );

      // Reduce stock ONLY if NOT a draft
      if (billStatus !== 'draft') {
        // If it's a return (negative qty), this logic works perfectly:
        // quantity = quantity - (-1)  => quantity = quantity + 1
        await pool.query(
          `UPDATE medicines SET quantity = quantity - $1 WHERE id = $2`,
          [item.qty, item.id]
        );
      }
    }

    res.json({
      success: true,
      message: billStatus === 'draft' ? "✅ Draft saved successfully" : "✅ Bill generated successfully",
      billId: billId,
      billData: req.body // Send back data for printing
    });

  } catch (error) {
    console.error("Billing Error:", error);
    res.status(500).json({ error: "Billing failed" });
  }
};

// ✅ GET ALL BILLS
exports.getAllBills = async (req, res) => {
  const result = await pool.query("SELECT * FROM bills ORDER BY id DESC");
  res.json(result.rows);
};

// ✅ GET BILL DETAILS
exports.getBillDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT bi.*, m.name as medicine_name, m.company
      FROM bill_items bi
      JOIN medicines m ON bi.medicine_id = m.id
      WHERE bi.bill_id = $1
    `, [id]);
    res.json(result.rows);
  } catch (error) {
    console.error("View Bill Error:", error);
    res.status(500).json({ error: "Failed to fetch bill details" });
  }
};
