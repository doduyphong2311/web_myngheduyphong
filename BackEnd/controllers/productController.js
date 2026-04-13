const productModel = require("../models/productModel");

// ================= GET ALL =================
const getAllProducts = async (req, res) => {
  try {
    const products = await productModel.getProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getAllProductsDetail = async (req, res) => {
  try {
    const products = await productModel.getAllProductsDetail();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ================= GET DETAIL =================
const getProductDetail = async (req, res) => {
  try {
    const product = await productModel.getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ================= CREATE =================
const createProduct = async (req, res) => {
  try {
    const { name, description, categoryId, sizes } = req.body;

    // ảnh chính
    const mainImage = req.files?.main_image?.[0]?.filename || null;

    // ảnh phụ
    const subImages = req.files?.images
      ? req.files.images.map((f) => f.filename)
      : [];

    if (!name || !categoryId) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    await productModel.createProduct({
      name,
      description,
      image: mainImage,
      category_id: categoryId,
      images: subImages,
      sizes: JSON.parse(sizes || "[]"),
    });

    res.json({ message: "Thêm thành công" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ================= DELETE =================
const deleteProduct = async (req, res) => {
  try {
    await productModel.deleteProduct(req.params.id);
    res.json({ message: "Xóa thành công" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// ================= UPDATE =================
const editProduct = async (req, res) => {
  try {
    const { name, description, categoryId, sizes } = req.body;

    let parsedSizes = [];
    try {
      parsedSizes = JSON.parse(sizes || "[]");
    } catch (e) {
      parsedSizes = [];
    }

    let updateData = {
      name,
      description,
      category_id: categoryId,
      sizes: parsedSizes,
    };

    // ảnh chính
    if (req.files?.main_image) {
      updateData.image = req.files.main_image[0].filename;
    }

    // ảnh phụ
    if (req.files?.images) {
      updateData.images = req.files.images.map((f) => f.filename);
    }

    //console.log("UPDATE DATA:", updateData);

    await productModel.editProduct(req.params.id, updateData);

    res.json({ message: "Sửa thành công" });
  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;

    const data = await productModel.getProductsByCategory(categoryId);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error });
  }
};

// ================= SEARCH =================
const searchProducts = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: "Thiếu query" });
    }

    const products = await productModel.searchProducts(q);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

module.exports = {
  getAllProducts,
  getProductDetail,
  createProduct,
  deleteProduct,
  editProduct,
  getProductsByCategory,
  getAllProductsDetail,
  searchProducts,
};
