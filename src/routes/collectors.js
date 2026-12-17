const express = require("express");
const { z } = require("zod");
const db = require("../db/connection");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

const collectorQuerySchema = z.object({
  zone_id: z.coerce.number().int().positive().optional()
}).strict();

const coverageSchema = z.object({
  zone_ids: z.array(z.coerce.number().int().positive()).max(100)
}).superRefine(({ zone_ids }, context) => {
  if (new Set(zone_ids).size !== zone_ids.length) {
    context.addIssue({
      code: "custom",
      message: "zone_ids must not contain duplicates",
      path: ["zone_ids"]
    });
  }
});

function getCollectorZones(collectorId) {
  return db.prepare(`
    SELECT z.id, z.name, z.sector, z.district
    FROM collector_zones cz
    JOIN zones z ON z.id = cz.zone_id
    WHERE cz.collector_id = ?
    ORDER BY z.name COLLATE NOCASE
  `).all(collectorId);
}

router.get("/", authenticate, authorize("admin"), (req, res) => {
  const parsed = collectorQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }

  let sql = `
    SELECT u.id, u.name, u.email, z.id AS zone_id, z.name AS zone_name,
      z.sector AS zone_sector, z.district AS zone_district
    FROM users u
    LEFT JOIN collector_zones cz ON cz.collector_id = u.id
    LEFT JOIN zones z ON z.id = cz.zone_id
    WHERE u.role = 'collector'
  `;
  const params = [];
  if (parsed.data.zone_id) {
    sql += ` AND EXISTS (
      SELECT 1 FROM collector_zones coverage
      WHERE coverage.collector_id = u.id AND coverage.zone_id = ?
    )`;
    params.push(parsed.data.zone_id);
  }
  sql += " ORDER BY u.name COLLATE NOCASE, z.name COLLATE NOCASE";

  const rows = db.prepare(sql).all(...params);
  const byId = new Map();
  for (const row of rows) {
    if (!byId.has(row.id)) {
      byId.set(row.id, { id: row.id, name: row.name, email: row.email, zones: [] });
    }
    if (row.zone_id !== null) {
      byId.get(row.id).zones.push({
        id: row.zone_id,
        name: row.zone_name,
        sector: row.zone_sector,
        district: row.zone_district
      });
    }
  }
  const data = [...byId.values()];
  res.json({ data, count: data.length });
});

router.put("/:id/zones", authenticate, authorize("admin"), (req, res) => {
  const parsedId = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!parsedId.success) {
    return res.status(400).json({ error: "ValidationError", message: "Collector ID must be a positive integer" });
  }

  const parsed = coverageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
  }

  const collector = db.prepare(
    "SELECT id, name, email FROM users WHERE id = ? AND role = 'collector'"
  ).get(parsedId.data);
  if (!collector) {
    return res.status(404).json({ error: "NotFound", message: "Collector not found" });
  }

  const { zone_ids: zoneIds } = parsed.data;
  if (zoneIds.length) {
    const existing = db.prepare(
      `SELECT id FROM zones WHERE id IN (${zoneIds.map(() => "?").join(",")})`
    ).all(...zoneIds);
    if (existing.length !== zoneIds.length) {
      return res.status(400).json({ error: "ValidationError", message: "Every zone_id must reference an existing zone" });
    }
  }

  const replaceCoverage = db.transaction(() => {
    db.prepare("DELETE FROM collector_zones WHERE collector_id = ?").run(collector.id);
    const insert = db.prepare("INSERT INTO collector_zones (collector_id, zone_id) VALUES (?, ?)");
    zoneIds.forEach((zoneId) => insert.run(collector.id, zoneId));
  });
  replaceCoverage();

  res.json({
    message: "Collector zone coverage updated",
    data: { ...collector, zones: getCollectorZones(collector.id) }
  });
});

module.exports = router;
