const { pool } = require("../config/db");

// ================= GET ALL =================
const getProducts = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.*, 
      c.name AS category_name
    FROM products p
    LEFT JOIN categories c 
    ON p.category_id = c.id
  `);
  return rows;
};

const getAllProductsDetail = async () => {
  const [rows] = await pool.query(`
    SELECT 
      p.*,
      pi.image AS sub_image,
      ps.size,
      ps.price
    FROM products p
    LEFT JOIN product_images pi ON p.id = pi.product_id
    LEFT JOIN product_sizes ps ON p.id = ps.product_id
  `);

  const products = {};

  rows.forEach((row) => {
    if (!products[row.id]) {
      products[row.id] = {
        id: row.id,
        name: row.name,
        image: row.image,
        images: [],
        variants: [],
      };
    }

    // ảnh phụ
    if (row.sub_image && !products[row.id].images.includes(row.sub_image)) {
      products[row.id].images.push(row.sub_image);
    }

    // size + price (gộp lại)
    if (
      row.size &&
      !products[row.id].variants.some((v) => v.size === row.size)
    ) {
      products[row.id].variants.push({
        size: row.size,
        price: row.price,
      });
    }
  });

  return Object.values(products);
};

// ================= GET DETAIL =================
const getProductById = async (id) => {
  // product
  const [product] = await pool.query("SELECT * FROM products WHERE id = ?", [
    id,
  ]);

  const [category] = await pool.query(
    "SELECT c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?",
    [id],
  );

  // images
  const [images] = await pool.query(
    "SELECT * FROM product_images WHERE product_id = ?",
    [id],
  );

  // sizes
  const [sizes] = await pool.query(
    "SELECT * FROM product_sizes WHERE product_id = ?",
    [id],
  );

  return {
    ...product[0],
    category_name: category[0]?.category_name || null,
    images,
    sizes,
  };
};

// ================= CREATE =================
const createProduct = async (data) => {
  const { name, description, image, category_id, sizes, images } = data;

  // 1. insert product
  const [result] = await pool.query(
    "INSERT INTO products (name, description, image, category_id) VALUES (?, ?, ?, ?)",
    [name, description, image, category_id],
  );

  const productId = result.insertId;

  // 2. insert ảnh phụ
  if (images && images.length > 0) {
    for (let img of images) {
      await pool.query(
        "INSERT INTO product_images (product_id, image) VALUES (?, ?)",
        [productId, img],
      );
    }
  }

  // 3. insert size
  if (sizes && sizes.length > 0) {
    for (let s of sizes) {
      await pool.query(
        "INSERT INTO product_sizes (product_id, size, price) VALUES (?, ?, ?)",
        [productId, s.size, s.price],
      );
    }
  }

  return productId;
};

// ================= DELETE =================
const deleteProduct = async (id) => {
  await pool.query("DELETE FROM products WHERE id = ?", [id]);
};

// ================= UPDATE =================
const editProduct = async (id, data) => {
  const { name, description, image, category_id, sizes, images } = data;

  // 1. update product
  if (image) {
    await pool.query(
      "UPDATE products SET name=?, description=?, image=?, category_id=? WHERE id=?",
      [name, description, image, category_id, id],
    );
  } else {
    await pool.query(
      "UPDATE products SET name=?, description=?, category_id=? WHERE id=?",
      [name, description, category_id, id],
    );
  }

  // 2. xóa ảnh cũ
  await pool.query("DELETE FROM product_images WHERE product_id = ?", [id]);

  // 3. thêm lại ảnh
  if (images && images.length > 0) {
    for (let img of images) {
      await pool.query(
        "INSERT INTO product_images (product_id, image) VALUES (?, ?)",
        [id, img],
      );
    }
  }

  // 4. xóa size cũ
  await pool.query("DELETE FROM product_sizes WHERE product_id = ?", [id]);

  // 5. thêm lại size
  if (sizes && sizes.length > 0) {
    for (let s of sizes) {
      await pool.query(
        "INSERT INTO product_sizes (product_id, size, price) VALUES (?, ?, ?)",
        [id, s.size, s.price],
      );
    }
  }
};

const getProductsByCategory = async (categoryId) => {
  const [rows] = await pool.query(
    `
  SELECT 
    p.id,
    p.name,
    p.image,
    c.name AS category_name,    
    MIN(s.price) AS min_price,
    MAX(s.price) AS max_price
  FROM products p
  LEFT JOIN product_sizes s 
    ON p.id = s.product_id
  LEFT JOIN categories c
    ON p.category_id = c.id
  WHERE p.category_id = ?
  GROUP BY p.id
  ORDER BY p.id DESC
`,
    [categoryId],
  );

  return rows;
};

// ================= SEARCH PRODUCTS =================
const searchProducts = async (query) => {
  const [rows] = await pool.query(
    `
  SELECT 
    p.id,
    p.name,
    p.image,
    c.name AS category_name,    
    MIN(s.price) AS min_price,
    MAX(s.price) AS max_price
  FROM products p
  LEFT JOIN product_sizes s 
    ON p.id = s.product_id
  LEFT JOIN categories c
    ON p.category_id = c.id
  WHERE p.name LIKE ?
  GROUP BY p.id
  ORDER BY p.id DESC
  LIMIT 10
`,
    [`%${query}%`],
  );

  return rows;
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  deleteProduct,
  editProduct,
  getProductsByCategory,
  getAllProductsDetail,
  searchProducts,
};
