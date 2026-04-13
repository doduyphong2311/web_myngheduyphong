const { pool } = require("../config/db");

const getAccounts = async () => {
  const [rows] = await pool.query(
    `SELECT id, name, email, role FROM users ORDER BY id DESC`,
  );
  return rows;
};

const getAccountById = async (id) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, role FROM users WHERE id = ?`,
    [id],
  );
  return rows[0];
};

const getAccountByEmail = async (email) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = ?`,
    [email],
  );
  return rows[0];
};

const createAccount = async (account) => {
  const { name, email, password, role } = account;
  const [result] = await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
    [name, email, password, role],
  );
  return result.insertId;
};

const updateAccount = async (id, account) => {
  const { name, email, password, role } = account;

  if (password) {
    await pool.query(
      `UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?`,
      [name, email, password, role, id],
    );
  } else {
    await pool.query(
      `UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?`,
      [name, email, role, id],
    );
  }
};

const deleteAccount = async (id) => {
  await pool.query(`DELETE FROM users WHERE id = ?`, [id]);
};

module.exports = {
  getAccounts,
  getAccountById,
  getAccountByEmail,
  createAccount,
  updateAccount,
  deleteAccount,
};
