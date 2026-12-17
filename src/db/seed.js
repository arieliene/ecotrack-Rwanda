const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const db = require("./connection");

db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password_hash, role)
  VALUES (?, ?, ?, ?)
`);

insertUser.run("System Administrator", "admin@waste.rw", bcrypt.hashSync("Admin123!", 12), "admin");
insertUser.run("Demo Collector", "collector@waste.rw", bcrypt.hashSync("Collector123!", 12), "collector");
insertUser.run("Demo Resident", "resident@waste.rw", bcrypt.hashSync("Resident123!", 12), "resident");

const insertZone = db.prepare(`
  INSERT OR IGNORE INTO zones (name, sector, district, description)
  VALUES (?, ?, ?, ?)
`);
insertZone.run("Kigali Heights", "Nyarugenge", "Nyarugenge", "Kigali Heights reporting zone");
insertZone.run("Nyamirambo Central", "Nyamirambo", "Nyarugenge", "Nyamirambo reporting zone");

const resident = db.prepare("SELECT id FROM users WHERE email = ?").get("resident@waste.rw");
const collector = db.prepare("SELECT id FROM users WHERE email = ?").get("collector@waste.rw");
const zone = db.prepare("SELECT id FROM zones WHERE name = ?").get("Kigali Heights");
const assignCollectorToZone = db.prepare(`
  INSERT OR IGNORE INTO collector_zones (collector_id, zone_id)
  VALUES (?, ?)
`);
["Kigali Heights", "Nyamirambo Central"].forEach((zoneName) => {
  const seededZone = db.prepare("SELECT id FROM zones WHERE name = ?").get(zoneName);
  if (seededZone) assignCollectorToZone.run(collector.id, seededZone.id);
});
const seedReportDescription = "Overflowing plastic waste beside the roadside bin";
const seedReportLocation = "Road 12, near market";
const seedReportExists = db.prepare(`
  SELECT id FROM waste_reports
  WHERE reporter_id = ? AND zone_id = ? AND category = 'plastic'
    AND description = ? AND location = ?
`).get(resident.id, zone.id, seedReportDescription, seedReportLocation);
if (!seedReportExists) {
  db.prepare(`
    INSERT INTO waste_reports
    (reporter_id, zone_id, category, description, location, status, priority)
    VALUES (?, ?, 'plastic', ?, ?, 'reported', 'medium')
  `).run(resident.id, zone.id, seedReportDescription, seedReportLocation);
}

console.log("Database seeded.");
console.log("Login credentials:");
console.log("  admin@waste.rw / Admin123!");
console.log("  collector@waste.rw / Collector123!");
console.log("  resident@waste.rw / Resident123!");
db.close();
