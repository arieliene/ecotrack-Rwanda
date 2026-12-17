const express = require("express");
const { z } = require("zod");
const db = require("../db/connection");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

const taskSchema = z.object({
  report_id: z.coerce.number().int().positive(),
  collector_id: z.coerce.number().int().positive().optional().nullable(),
  scheduled_at: z.string().datetime().optional().nullable(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]).optional().default("pending"),
  notes: z.string().trim().max(1000).optional().nullable()
});

router.get("/", authenticate, authorize("admin", "collector"), (req, res) => {
  let sql = `
    SELECT ct.*, r.description AS report_description, u.name AS collector_name
    FROM collection_tasks ct
    JOIN waste_reports r ON r.id = ct.report_id
    LEFT JOIN users u ON u.id = ct.collector_id
  `;
  const params = [];
  if (req.user.role === "collector") {
    sql += " WHERE ct.collector_id = ?";
    params.push(req.user.id);
  }
  sql += " ORDER BY ct.created_at DESC";
  const tasks = db.prepare(sql).all(...params);
  res.json({ data: tasks, count: tasks.length });
});

router.post("/", authenticate, authorize("admin"), (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const report = db.prepare("SELECT id, zone_id FROM waste_reports WHERE id = ?").get(parsed.data.report_id);
  if (!report) return res.status(400).json({ error: "ValidationError", message: "report_id does not exist" });
  if (parsed.data.collector_id) {
    const collector = db.prepare("SELECT id, role FROM users WHERE id = ?").get(parsed.data.collector_id);
    if (!collector || collector.role !== "collector") {
      return res.status(400).json({ error: "ValidationError", message: "collector_id must reference a collector" });
    }
    const coverage = db.prepare(`
      SELECT 1 FROM collector_zones WHERE collector_id = ? AND zone_id = ?
    `).get(collector.id, report.zone_id);
    if (!coverage) {
      return res.status(400).json({
        error: "ValidationError",
        message: "collector_id must be assigned to the report's zone"
      });
    }
  }
  try {
    const result = db.prepare(`
      INSERT INTO collection_tasks
      (report_id, collector_id, scheduled_at, status, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      parsed.data.report_id,
      parsed.data.collector_id || null,
      parsed.data.scheduled_at || null,
      parsed.data.status,
      parsed.data.notes || null
    );
    db.prepare("UPDATE waste_reports SET status = 'assigned', updated_at = datetime('now') WHERE id = ?")
      .run(parsed.data.report_id);
    const task = db.prepare("SELECT * FROM collection_tasks WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json({ message: "Collection task created", data: task });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "Conflict", message: "This report already has a collection task" });
    }
    throw error;
  }
});

router.patch("/:id/status", authenticate, authorize("admin", "collector"), (req, res) => {
  const statusSchema = z.object({
    status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
    notes: z.string().trim().max(1000).optional()
  });
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }
  const task = db.prepare("SELECT * FROM collection_tasks WHERE id = ?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "NotFound", message: "Collection task not found" });
  if (req.user.role === "collector" && task.collector_id !== req.user.id) {
    return res.status(403).json({ error: "Forbidden", message: "You can only update your assigned tasks" });
  }

  const completedAt = parsed.data.status === "completed" ? new Date().toISOString() : null;
  db.prepare(`
    UPDATE collection_tasks
    SET status = ?, notes = COALESCE(?, notes), completed_at = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(parsed.data.status, parsed.data.notes || null, completedAt, req.params.id);

  if (parsed.data.status === "completed") {
    db.prepare("UPDATE waste_reports SET status = 'collected', updated_at = datetime('now') WHERE id = ?")
      .run(task.report_id);
  }
  const updated = db.prepare("SELECT * FROM collection_tasks WHERE id = ?").get(req.params.id);
  res.json({ message: "Collection task updated", data: updated });
});

module.exports = router;
