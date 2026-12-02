const bcrypt = require("bcryptjs");
const pool = require("./db");

const INITIAL_ADMIN_EMAIL = "genattorneys@yahoo.com";
const INITIAL_ADMIN_PASSWORD =
  process.env.INITIAL_ADMIN_PASSWORD || "Genattorneys@2026";

let initPromise = null;

/**
 * Ensures the `users` table exists and seeds the initial admin user
 * with a bcrypt-hashed password if not already present.
 */
async function ensureUsersTableAndSeed() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const existing = await pool.query(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [INITIAL_ADMIN_EMAIL]
  );

  if (existing.rows.length === 0) {
    const hashedPassword = await bcrypt.hash(INITIAL_ADMIN_PASSWORD, 10);
    await pool.query(
      `
      INSERT INTO users (email, password, role)
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO NOTHING
      `,
      [INITIAL_ADMIN_EMAIL.toLowerCase(), hashedPassword, "admin"]
    );
  }
}

function initUsersOnce() {
  if (!initPromise) {
    initPromise = ensureUsersTableAndSeed().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

if (require.main === module) {
  const path = require("path");
  require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
  ensureUsersTableAndSeed()
    .then(async () => {
      const check = await pool.query(
        `SELECT id, email, role, LEFT(password, 15) AS password_prefix, created_at FROM users`
      );
      console.table(check.rows);
      await pool.end();
    })
    .catch(async (err) => {
      console.error("Failed to initialize users table:", err);
      await pool.end();
      process.exit(1);
    });
}

module.exports = {
  ensureUsersTableAndSeed,
  initUsersOnce,
};
