const express = require("express");
const { z } = require("zod");
const db = require("../db/connection");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

const zoneSchema = z.object({
  name: z.string().trim().min(2).max(100),
  sector: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional().nullable()
});

router.get("/", authenticate, (req, res) => {
  const zones = db.prepare("SELECT * FROM zones ORDER BY name").all();
  res.json({ data: zones, count: zones.length });
});

router.get("/:id", authenticate, (req, res) => {
  const zone = db.prepare("SELECT * FROM zones WHERE id = ?").get(req.params.id);
  if (!zone) return res.status(404).json({ error: "NotFound", message: "Zone not found" });
  res.json({ data: zone });
});

router.post("/", authenticate, authorize("admin"), (req, res) => {
  const parsed = zoneSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  try {
    const result = db.prepare(`
      INSERT INTO zones (name, sector, district, description)
      VALUES (?, ?, ?, ?)
    `).run(parsed.data.name, parsed.data.sector, parsed.data.district, parsed.data.description || null);
    const zone = db.prepare("SELECT * FROM zones WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json({ message: "Zone created", data: zone });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Conflict", message: "Zone name already exists" });
    }
    throw error;
  }
});

router.put("/:id", authenticate, authorize("admin"), (req, res) => {
  const parsed = zoneSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const existing = db.prepare("SELECT id FROM zones WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "NotFound", message: "Zone not found" });

  db.prepare(`
    UPDATE zones SET name = ?, sector = ?, district = ?, description = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(parsed.data.name, parsed.data.sector, parsed.data.district, parsed.data.description || null, req.params.id);
  const zone = db.prepare("SELECT * FROM zones WHERE id = ?").get(req.params.id);
  res.json({ message: "Zone updated", data: zone });
});

router.delete("/:id", authenticate, authorize("admin"), (req, res) => {
  const existing = db.prepare("SELECT id FROM zones WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "NotFound", message: "Zone not found" });
  try {
    db.prepare("DELETE FROM zones WHERE id = ?").run(req.params.id);
    res.status(204).send();
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.status(409).json({
        error: "Conflict",
        message: "Zone cannot be deleted because it is used by waste reports"
      });
    }
    throw error;
  }
});

module.exports = router;
