const express = require("express");
const db = require("../db/pool");

const router = express.Router();

router.get("/", async (req, res) => {
  let database = "not_configured";

  if (db.isConfigured) {
    try {
      await db.checkConnection();
      database = "connected";
    } catch (error) {
      database = "disconnected";
    }
  }

  res.json({
    status: database === "disconnected" ? "degraded" : "ok",
    service: "apmapp-api",
    database,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
