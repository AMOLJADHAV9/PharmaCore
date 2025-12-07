require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function setupDatabase() {
    try {
        const client = await pool.connect();
        console.log("✅ Custom DB Script Connected!");

        // Check/Create Bills Table
        await client.query(`
      CREATE TABLE IF NOT EXISTS bills (
        id SERIAL PRIMARY KEY,
        customer_name VARCHAR(255),
        customer_mobile VARCHAR(20),
        total_amount NUMERIC(10, 2),
        gst NUMERIC(10, 2),
        grand_total NUMERIC(10, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log("✅ 'bills' table ready.");

        // Check/Create Bill Items Table
        await client.query(`
      CREATE TABLE IF NOT EXISTS bill_items (
        id SERIAL PRIMARY KEY,
        bill_id INTEGER REFERENCES bills(id) ON DELETE CASCADE,
        medicine_id INTEGER REFERENCES medicines(id),
        quantity INTEGER,
        price NUMERIC(10, 2),
        total NUMERIC(10, 2)
      );
    `);
        console.log("✅ 'bill_items' table ready.");

        client.release();
    } catch (err) {
        console.error("❌ Database Setup Error:", err);
    } finally {
        pool.end();
    }
}

setupDatabase();
