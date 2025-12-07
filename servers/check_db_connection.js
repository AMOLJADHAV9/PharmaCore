const result = require("dotenv").config();
console.log("Dotenv result:", result);
console.log("DB_PASSWORD type:", typeof process.env.DB_PASSWORD);
console.log("DB_PASSWORD value:", process.env.DB_PASSWORD ? "*****" : "undefined");
const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function testConnection() {
    try {
        console.log("Testing connection...");
        const client = await pool.connect();
    } finally {
        pool.end();
    }
}

testConnection();
