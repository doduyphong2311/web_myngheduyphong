const mysql = require("mysql2/promise");
require("dotenv").config();

// Tạo pool kết nối
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Hàm test kết nối
const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Kết nối MySQL thành công");
    connection.release();
  } catch (error) {
    console.error("❌ Lỗi DB:", error);
  }
};

module.exports = {
  pool,
  connectDB,
};