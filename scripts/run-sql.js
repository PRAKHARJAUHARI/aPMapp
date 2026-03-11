const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const dotenv = require("dotenv");

dotenv.config();

async function run() {
  const filePath = process.argv[2];
  if (!filePath) {
    throw new Error("Usage: node scripts/run-sql.js <path-to-sql-file>");
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to run SQL scripts");
  }

  const absolutePath = path.resolve(process.cwd(), filePath);
  const sql = fs.readFileSync(absolutePath, "utf8");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await pool.query(sql);
    console.log(`Executed SQL script: ${absolutePath}`);
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
