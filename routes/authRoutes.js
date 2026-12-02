const express = require("express");
const {
  login,
  verifySession,
  changePassword,
  resetPassword,
} = require("../controllers/authController");
const { requireAdminAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);
router.get("/me", requireAdminAuth, verifySession);
router.post("/change-password", requireAdminAuth, changePassword);
router.post("/reset-password", resetPassword);

module.exports = router;
