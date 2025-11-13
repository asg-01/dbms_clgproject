const mysql = require("mysql2");
require("dotenv").config();

// Create connection pool for better performance
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "medical_shop_db",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test database connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
    console.error("\nPlease check:");
    console.error("1. MySQL is running");
    console.error("2. Database credentials in .env file are correct");
    console.error(
      '3. Database "medical_shop_db" exists (run schema.sql first)'
    );
  } else {
    console.log("✅ Database connected successfully!");
    connection.release();
  }
});

// Export promise-based pool for async/await
const promisePool = pool.promise();

module.exports = promisePool;
