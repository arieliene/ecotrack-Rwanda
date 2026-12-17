require("dotenv").config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || "development-only-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
  databasePath: process.env.DATABASE_PATH || "./data/waste.db",
  corsOrigin: process.env.CORS_ORIGIN || "*"
};
