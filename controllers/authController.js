const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { initUsersOnce } = require("../config/initUsers");
const { JWT_SECRET } = require("../middleware/authMiddleware");

function safeCompareSecret(provided, expected) {
  if (!provided || !expected) return false;
  const a = crypto.createHash("sha256").update(String(provided)).digest();
  const b = crypto.createHash("sha256").update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

const login = async (req, res) => {
  try {
    await initUsersOnce();

    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const result = await pool.query(
      `
      SELECT id, email, password, role
      FROM users
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1
      `,
      [String(email).trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(String(password), user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Authentication failed. Please try again.",
    });
  }
};

const verifySession = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, role FROM users WHERE id = $1 LIMIT 1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    return res.status(200).json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Verify session error:", error);
    return res.status(500).json({
      message: "Failed to verify session.",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required.",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long.",
      });
    }

    const result = await pool.query(
      `SELECT id, email, password FROM users WHERE id = $1 LIMIT 1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(String(currentPassword), user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), 10);
    await pool.query(
      `UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [hashedPassword, user.id]
    );

    return res.status(200).json({
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({
      message: "Failed to update password. Please try again.",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    await initUsersOnce();

    const { email, recoveryKey, currentPassword, newPassword } = req.body || {};
    if (!email || !newPassword) {
      return res.status(400).json({
        message: "Email and new password are required.",
      });
    }

    if (!recoveryKey && !currentPassword) {
      return res.status(400).json({
        message: "Recovery key or current password is required to reset password.",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long.",
      });
    }

    const result = await pool.query(
      `SELECT id, email, password, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [String(email).trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or verification credentials.",
      });
    }

    const user = result.rows[0];
    let authorized = false;

    if (recoveryKey) {
      const configuredKey = process.env.ADMIN_RESET_KEY;
      if (!configuredKey) {
        return res.status(503).json({
          message:
            "Recovery key reset is not configured on the server. Set ADMIN_RESET_KEY in Backend environment or use the CLI reset script.",
        });
      }
      authorized = safeCompareSecret(recoveryKey, configuredKey);
    } else if (currentPassword) {
      authorized = await bcrypt.compare(String(currentPassword), user.password);
    }

    if (!authorized) {
      return res.status(401).json({
        message: "Invalid email or verification credentials.",
      });
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), 10);
    await pool.query(
      `UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [hashedPassword, user.id]
    );

    return res.status(200).json({
      message: "Password reset successfully. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      message: "Failed to reset password. Please try again.",
    });
  }
};

module.exports = {
  login,
  verifySession,
  changePassword,
  resetPassword,
};
