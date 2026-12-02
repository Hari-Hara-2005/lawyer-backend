const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { ensureUsersTableAndSeed } = require("../config/initUsers");

async function main() {
  const [, , emailArg, newPasswordArg] = process.argv;

  if (!emailArg || !newPasswordArg) {
    console.error(
      "Usage: node scripts/resetPassword.js <email> <newPassword>"
    );
    process.exit(1);
  }

  if (newPasswordArg.length < 8) {
    console.error("Error: Password must be at least 8 characters long.");
    process.exit(1);
  }

  await ensureUsersTableAndSeed();

  const hashedPassword = await bcrypt.hash(newPasswordArg, 10);
  const result = await pool.query(
    `
    UPDATE users
    SET password = $1, updated_at = CURRENT_TIMESTAMP
    WHERE LOWER(email) = LOWER($2)
    RETURNING id, email, role, updated_at
    `,
    [hashedPassword, emailArg.trim()]
  );

  if (result.rows.length === 0) {
    console.error(`No user found with email: ${emailArg}`);
    process.exit(1);
  }

  console.log("Password reset successfully for user:");
  console.table(result.rows);
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error("Failed to reset password:", err);
    await pool.end();
    process.exit(1);
  });
