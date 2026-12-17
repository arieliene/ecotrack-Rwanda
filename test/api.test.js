const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret-long-enough";
process.env.DATABASE_PATH = ":memory:";

const fs = require("fs");
const path = require("path");
const db = require("../src/db/connection");
const app = require("../src/app");

db.exec(fs.readFileSync(path.join(__dirname, "..", "src", "db", "schema.sql"), "utf8"));

async function request(method, url, body, token) {
  const listener = app.listen(0);
  await new Promise(resolve => listener.once("listening", resolve));
  const port = listener.address().port;
  const response = await fetch(`http://127.0.0.1:${port}${url}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  listener.close();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

test("health endpoint is public", async () => {
  const response = await request("GET", "/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("resident can register, login and create a report", async () => {
  const registered = await request("POST", "/api/auth/register", {
    name: "Test Resident",
    email: "test@example.com",
    password: "Password123!"
  });
  assert.equal(registered.status, 201);

  const login = await request("POST", "/api/auth/login", {
    email: "test@example.com",
    password: "Password123!"
  });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);

  db.prepare("INSERT INTO zones (name, sector, district) VALUES (?, ?, ?)")
    .run("Test Zone", "Test Sector", "Test District");
  const zone = db.prepare("SELECT id FROM zones WHERE name = 'Test Zone'").get();

  const created = await request("POST", "/api/reports", {
    zone_id: zone.id,
    category: "plastic",
    description: "Plastic waste has accumulated beside the road",
    location: "Test Road",
    priority: "high"
  }, login.body.token);
  assert.equal(created.status, 201);

  const listed = await request("GET", "/api/reports", null, login.body.token);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.count, 1);
});

test("protected endpoint rejects missing token", async () => {
  const response = await request("GET", "/api/zones");
  assert.equal(response.status, 401);
  assert.equal(response.body.error, "Unauthorized");
});

test("admins manage collector zone coverage and tasks enforce matching zones", async () => {
  const adminId = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ('Test Admin', 'admin-test@example.com', 'test-hash', 'admin')
  `).run().lastInsertRowid;
  const collectorId = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ('Test Collector', 'collector-test@example.com', 'test-hash', 'collector')
  `).run().lastInsertRowid;
  const residentId = db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES ('Coverage Reporter', 'coverage@example.com', 'test-hash', 'resident')
  `).run().lastInsertRowid;
  const zoneOneId = db.prepare(`
    INSERT INTO zones (name, sector, district) VALUES ('Coverage Zone One', 'Sector One', 'District')
  `).run().lastInsertRowid;
  const zoneTwoId = db.prepare(`
    INSERT INTO zones (name, sector, district) VALUES ('Coverage Zone Two', 'Sector Two', 'District')
  `).run().lastInsertRowid;
  const reportOneId = db.prepare(`
    INSERT INTO waste_reports (reporter_id, zone_id, category, description, location)
    VALUES (?, ?, 'plastic', 'A report in the covered zone', 'Test Lane One')
  `).run(residentId, zoneOneId).lastInsertRowid;
  const reportTwoId = db.prepare(`
    INSERT INTO waste_reports (reporter_id, zone_id, category, description, location)
    VALUES (?, ?, 'plastic', 'A report outside collector coverage', 'Test Lane Two')
  `).run(residentId, zoneTwoId).lastInsertRowid;
  const adminToken = jwt.sign({ sub: adminId, role: "admin" }, process.env.JWT_SECRET);
  const collectorToken = jwt.sign({ sub: collectorId, role: "collector" }, process.env.JWT_SECRET);

  const forbiddenList = await request("GET", "/api/collectors", null, collectorToken);
  assert.equal(forbiddenList.status, 403);
  const forbiddenCoverageUpdate = await request("PUT", `/api/collectors/${collectorId}/zones`, {
    zone_ids: [zoneOneId]
  }, collectorToken);
  assert.equal(forbiddenCoverageUpdate.status, 403);
  const invalidZoneFilter = await request("GET", "/api/collectors?zone_id=invalid", null, adminToken);
  assert.equal(invalidZoneFilter.status, 400);

  const invalidCoverage = await request("PUT", `/api/collectors/${collectorId}/zones`, {
    zone_ids: [zoneOneId, 99999]
  }, adminToken);
  assert.equal(invalidCoverage.status, 400);

  const coverage = await request("PUT", `/api/collectors/${collectorId}/zones`, {
    zone_ids: [zoneOneId]
  }, adminToken);
  assert.equal(coverage.status, 200);
  assert.deepEqual(coverage.body.data.zones.map(zone => zone.id), [zoneOneId]);

  const eligible = await request("GET", `/api/collectors?zone_id=${zoneOneId}`, null, adminToken);
  assert.equal(eligible.status, 200);
  assert.equal(eligible.body.count, 1);
  assert.equal(eligible.body.data[0].id, collectorId);

  const ineligible = await request("GET", `/api/collectors?zone_id=${zoneTwoId}`, null, adminToken);
  assert.equal(ineligible.status, 200);
  assert.equal(ineligible.body.count, 0);

  const wrongZoneTask = await request("POST", "/api/tasks", {
    report_id: reportTwoId,
    collector_id: collectorId
  }, adminToken);
  assert.equal(wrongZoneTask.status, 400);
  assert.match(wrongZoneTask.body.message, /report's zone/);

  const task = await request("POST", "/api/tasks", {
    report_id: reportOneId,
    collector_id: collectorId
  }, adminToken);
  assert.equal(task.status, 201);
  assert.equal(task.body.data.collector_id, collectorId);
});
