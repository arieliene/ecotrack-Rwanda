const jwt = require("jsonwebtoken");
const config = require("../config");
const db = require("../db/connection");

function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Unauthorized", message: "Bearer token is required" });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = db.prepare(
      "SELECT id, name, email, role FROM users WHERE id = ?"
    ).get(payload.sub);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized", message: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Unauthorized", message: "Invalid or expired token" });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to perform this operation"
      });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
