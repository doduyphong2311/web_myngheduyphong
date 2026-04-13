const express = require("express");
const { pool, connectDB } = require("./config/db");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// gọi DB
connectDB();

// test
app.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM products");
  res.json(rows);
});

// routes
const productRouter = require("./router/productRouter");
const categoryRouter = require("./router/categoryRouter");
const accountRouter = require("./router/accountRouter");
const orderRouter = require("./router/orderRouter");

app.use("/api/products", productRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/accounts", accountRouter);
app.use("/api/orders", orderRouter);

app.listen(3000, () => {
  console.log("🚀 Server chạy tại http://localhost:3000");
});
