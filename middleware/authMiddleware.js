const jwt = require("jsonwebtoken");

const JWT_SECRET =
  process.env.JWT_SECRET || "genattorneys_super_secret_jwt_key_2026_prod";

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required. Please sign in.",
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      message: "Authentication token missing.",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin permission required.",
      });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      message: "Session expired or invalid. Please sign in again.",
    });
  }
}

module.exports = {
  JWT_SECRET,
  requireAdminAuth,
};
