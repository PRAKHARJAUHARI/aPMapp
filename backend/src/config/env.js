const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "replace-this-jwt-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "12h",
  appBaseUrl: process.env.APP_BASE_URL || "http://localhost:4000",
};
