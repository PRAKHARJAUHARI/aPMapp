const { Pool } = require("pg");
const { databaseUrl } = require("../config/env");

let pool = null;

if (databaseUrl) {
  pool = new Pool({
    connectionString: databaseUrl,
  });
}

async function query(text, params = []) {
  if (!pool) {
    throw new Error("DATABASE_URL is not configured");
  }
  return pool.query(text, params);
}

async function checkConnection() {
  if (!pool) {
    return false;
  }

  await pool.query("SELECT 1");
  return true;
}

module.exports = {
  query,
  checkConnection,
  isConfigured: Boolean(pool),
};
