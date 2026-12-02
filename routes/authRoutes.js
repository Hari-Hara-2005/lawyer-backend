const express = require("express");
const { login, verifySession } = require("../controllers/authController");
const { requireAdminAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);
router.get("/me", requireAdminAuth, verifySession);

module.exports = router;
