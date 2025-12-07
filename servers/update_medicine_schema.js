require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function updateSchema() {
    try {
        const client = await pool.connect();
        console.log("✅ Connecting to Database...");

        // Add 'content' column if it doesn't exist
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='medicines' AND column_name='content') THEN
                    ALTER TABLE medicines ADD COLUMN content TEXT;
                    RAISE NOTICE 'Added content column to medicines table';
                END IF;
            END
            $$;
        `);
        console.log("✅ 'medicines' table schema updated successfully.");

        client.release();
    } catch (err) {
        console.error("❌ Schema Update Error:", err);
    } finally {
        pool.end();
    }
}

updateSchema();
