import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "saas",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// quick check at startup
export async function testDBConnection() {
  try {
    const conn = await pool.getConnection();
    console.log("✅ MySQL connected");
    conn.release();
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1); // stop app if DB is dead
  }
}

export default pool;
