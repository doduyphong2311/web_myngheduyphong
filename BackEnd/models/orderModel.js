const { pool } = require("../config/db");

const createOrder = async ({ user_id, total, status }) => {
  const [result] = await pool.query(
    "INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)",
    [user_id, total, status],
  );

  return result.insertId;
};

const createOrderItems = async (orderId, items) => {
  if (!items || items.length === 0) {
    return;
  }

  for (const item of items) {
    await pool.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
      [orderId, item.productId, item.quantity, item.price],
    );
  }
};

const getOrders = async () => {
  const [rows] = await pool.query(
    `SELECT
      o.id,
      o.user_id,
      o.total,
      o.status,
      o.created_at,
      u.name AS user_name,
      u.email AS user_email
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    ORDER BY o.id DESC`,
  );
  return rows;
};

const getOrderById = async (orderId) => {
  const [orders] = await pool.query(
    `SELECT
      o.id,
      o.user_id,
      o.total,
      o.status,
      o.created_at,
      u.name AS user_name,
      u.email AS user_email
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    WHERE o.id = ?`,
    [orderId],
  );

  if (!orders.length) {
    return null;
  }

  const [items] = await pool.query(
    `SELECT
      oi.id,
      oi.product_id,
      oi.quantity,
      oi.price,
      p.name AS product_name,
      p.image AS product_image
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?`,
    [orderId],
  );

  return {
    ...orders[0],
    items,
  };
};

const updateOrderStatus = async (orderId, status) => {
  await pool.query("UPDATE orders SET status = ? WHERE id = ?", [
    status,
    orderId,
  ]);
};

module.exports = {
  createOrder,
  createOrderItems,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
