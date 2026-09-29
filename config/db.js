const { Pool } = require("pg");

const pool = new Pool({
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,

    ssl: {
        rejectUnauthorized: false,
    },
});

pool.on("connect", () => {
    console.log("✅ Neon PostgreSQL connected");
});

pool.on("error", (error) => {
    console.error("❌ PostgreSQL pool error:", error);
});

module.exports = pool;