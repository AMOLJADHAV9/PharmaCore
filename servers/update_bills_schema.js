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

        // Add 'doctor_name' column
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='bills' AND column_name='doctor_name') THEN
                    ALTER TABLE bills ADD COLUMN doctor_name TEXT;
                    RAISE NOTICE 'Added doctor_name column to bills table';
                END IF;
            END
            $$;
        `);

        // Add 'hospital_name' column
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='bills' AND column_name='hospital_name') THEN
                    ALTER TABLE bills ADD COLUMN hospital_name TEXT;
                    RAISE NOTICE 'Added hospital_name column to bills table';
                END IF;
            END
            $$;
        `);

        console.log("✅ 'bills' table schema updated successfully.");

        client.release();
    } catch (err) {
        console.error("❌ Schema Update Error:", err);
    } finally {
        pool.end();
    }
}

updateSchema();
