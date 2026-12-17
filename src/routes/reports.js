const express = require("express");
const { z } = require("zod");
const db = require("../db/connection");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

const reportSchema = z.object({
  zone_id: z.coerce.number().int().positive(),
  category: z.enum(["household", "plastic", "organic", "hazardous", "construction"]),
  description: z.string().trim().min(10).max(1000),
  location: z.string().trim().min(3).max(255),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  image_url: z.url().optional().nullable()
});

const statusSchema = z.object({
  status: z.enum(["reported", "verified", "assigned", "collected", "closed"])
});

const reportSelect = `
  SELECT r.*, u.name AS reporter_name, z.name AS zone_name
  FROM waste_reports r
  JOIN users u ON u.id = r.reporter_id
  JOIN zones z ON z.id = r.zone_id
`;

router.get("/", authenticate, (req, res) => {
  let sql = reportSelect;
  const params = [];
  const filters = [];

  if (req.user.role === "resident") {
    filters.push("r.reporter_id = ?");
    params.push(req.user.id);
  }
  if (req.query.status) {
    filters.push("r.status = ?");
    params.push(req.query.status);
  }
  if (req.query.zone_id) {
    filters.push("r.zone_id = ?");
    params.push(req.query.zone_id);
  }
  if (filters.length) sql += " WHERE " + filters.join(" AND ");
  sql += " ORDER BY r.created_at DESC";

  res.json({ data: db.prepare(sql).all(...params), count: db.prepare(sql).all(...params).length });
});

router.get("/:id", authenticate, (req, res) => {
  const report = db.prepare(reportSelect + " WHERE r.id = ?").get(req.params.id);
  if (!report) return res.status(404).json({ error: "NotFound", message: "Report not found" });
  if (req.user.role === "resident" && report.reporter_id !== req.user.id) {
    return res.status(403).json({ error: "Forbidden", message: "You can only view your own reports" });
  }
  res.json({ data: report });
});

router.post("/", authenticate, authorize("resident", "admin"), (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const zone = db.prepare("SELECT id FROM zones WHERE id = ?").get(parsed.data.zone_id);
  if (!zone) return res.status(400).json({ error: "ValidationError", message: "zone_id does not exist" });

  const result = db.prepare(`
    INSERT INTO waste_reports
    (reporter_id, zone_id, category, description, location, priority, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    req.user.id,
    parsed.data.zone_id,
    parsed.data.category,
    parsed.data.description,
    parsed.data.location,
    parsed.data.priority,
    parsed.data.image_url || null
  );
  const report = db.prepare(reportSelect + " WHERE r.id = ?").get(result.lastInsertRowid);
  res.status(201).json({ message: "Waste report created", data: report });
});

router.put("/:id", authenticate, authorize("resident", "admin"), (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const existing = db.prepare("SELECT * FROM waste_reports WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "NotFound", message: "Report not found" });
  if (req.user.role === "resident" && existing.reporter_id !== req.user.id) {
    return res.status(403).json({ error: "Forbidden", message: "You can only update your own reports" });
  }

  db.prepare(`
    UPDATE waste_reports
    SET zone_id = ?, category = ?, description = ?, location = ?, priority = ?, image_url = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    parsed.data.zone_id,
    parsed.data.category,
    parsed.data.description,
    parsed.data.location,
    parsed.data.priority,
    parsed.data.image_url || null,
    req.params.id
  );
  const report = db.prepare(reportSelect + " WHERE r.id = ?").get(req.params.id);
  res.json({ message: "Waste report updated", data: report });
});

router.patch("/:id/status", authenticate, authorize("admin", "collector"), (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const result = db.prepare(`
    UPDATE waste_reports SET status = ?, updated_at = datetime('now') WHERE id = ?
  `).run(parsed.data.status, req.params.id);
  if (!result.changes) return res.status(404).json({ error: "NotFound", message: "Report not found" });
  const report = db.prepare(reportSelect + " WHERE r.id = ?").get(req.params.id);
  res.json({ message: "Report status updated", data: report });
});

router.delete("/:id", authenticate, authorize("resident", "admin"), (req, res) => {
  const existing = db.prepare("SELECT * FROM waste_reports WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "NotFound", message: "Report not found" });
  if (req.user.role === "resident" && existing.reporter_id !== req.user.id) {
    return res.status(403).json({ error: "Forbidden", message: "You can only delete your own reports" });
  }
  db.prepare("DELETE FROM waste_reports WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

module.exports = router;
