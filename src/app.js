const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const config = require("./config");
const openapi = require("../docs/openapi.json");

const authRoutes = require("./routes/auth");
const collectorRoutes = require("./routes/collectors");
const zoneRoutes = require("./routes/zones");
const reportRoutes = require("./routes/reports");
const taskRoutes = require("./routes/tasks");

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.corsOrigin === "*" ? "*" : config.corsOrigin.split(",") }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "Rwanda Waste Management API",
    status: "operational",
    documentation: "/docs"
  });
});
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/collectors", collectorRoutes);
app.use("/api/zones", zoneRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use((req, res) => {
  res.status(404).json({ error: "NotFound", message: "API route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "InternalServerError", message: "Unexpected server error" });
});

module.exports = app;
