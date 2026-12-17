const app = require("./app");
const db = require("./db/connection");
const fs = require("fs");
const path = require("path");
const config = require("./config");

const schema = fs.readFileSync(path.join(__dirname, "db", "schema.sql"), "utf8");
db.exec(schema);

app.listen(config.port, () => {
  console.log(`Waste Management API listening on http://localhost:${config.port}`);
  console.log(`Swagger documentation: http://localhost:${config.port}/docs`);
});
