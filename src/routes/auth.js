const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const db = require("../db/connection");
const config = require("../config");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(8).max(72),
  role: z.enum(["resident", "collector", "admin"]).optional().default("resident")
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1)
});

router.post("/register", (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }

  const { name, email, password, role } = parsed.data;
  if (role !== "resident") {
    return res.status(403).json({
      error: "Forbidden",
      message: "Public registration can only create resident accounts"
    });
  }

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (exists) {
    return res.status(409).json({ error: "Conflict", message: "Email is already registered" });
  }

  const passwordHash = bcrypt.hashSync(password, 12);
  const result = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, ?)
  `).run(name, email.toLowerCase(), passwordHash, role);

  const user = db.prepare("SELECT id, name, email, role FROM users WHERE id = ?").get(result.lastInsertRowid);
  return res.status(201).json({ message: "Account created", data: user });
});

router.post("/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }

  const user = db.prepare(
    "SELECT id, name, email, role, password_hash FROM users WHERE email = ?"
  ).get(parsed.data.email.toLowerCase());
  if (!user || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
    return res.status(401).json({ error: "Unauthorized", message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
  return res.json({
    message: "Login successful",
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.get("/me", authenticate, (req, res) => {
  res.json({ data: req.user });
});

module.exports = router;
