const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const config = require("../config");

const absolutePath = config.databasePath === ":memory:"
  ? ":memory:"
  : path.resolve(config.databasePath);
if (absolutePath !== ":memory:") {
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
}

const db = new Database(absolutePath);
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

module.exports = db;
