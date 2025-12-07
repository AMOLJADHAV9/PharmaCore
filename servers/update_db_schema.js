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
        console.log("✅ Validating Database Schema...");

        // Add customer_address
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='bills' AND column_name='customer_address') THEN
                    ALTER TABLE bills ADD COLUMN customer_address TEXT;
                    RAISE NOTICE 'Added customer_address column';
                END IF;
            END
            $$;
        `);

        // Add bill_date
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='bills' AND column_name='bill_date') THEN
                    ALTER TABLE bills ADD COLUMN bill_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
                    RAISE NOTICE 'Added bill_date column';
                END IF;
            END
            $$;
        `);

        // Add status
        await client.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='bills' AND column_name='status') THEN
                    ALTER TABLE bills ADD COLUMN status VARCHAR(20) DEFAULT 'paid';
                    RAISE NOTICE 'Added status column';
                END IF;
            END
            $$;
        `);

        console.log("✅ Database Schema Updated Successfully.");
        client.release();
    } catch (err) {
        console.error("❌ Schema Update Error:", err);
    } finally {
        pool.end();
    }
}

updateSchema();
