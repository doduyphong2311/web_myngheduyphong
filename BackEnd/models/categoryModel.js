const { pool } = require('../config/db');

const getCategory = async () => {
    const [rows] = await pool.query('SELECT * FROM categories');
    return rows;
}

const createCategory = async (data) => {
    const { name, description } = data;
    const [result] = await pool.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
    return result;
};

const deleteCategory = async (id) => {
    await pool.query('DELETE FROM categories WHERE id = ?', [id]);
};

const editCategory = async (id, data) => {
    const { name, description } = data;
    await pool.query('UPDATE categories SET name=?, description=? WHERE id=?', [name, description, id]);
};

module.exports = {
    getCategory,
    createCategory,
    deleteCategory,
    editCategory
};