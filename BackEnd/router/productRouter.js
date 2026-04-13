const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const upload = require("../config/upload");

// ================= GET =================
router.get("/", productController.getAllProducts);
router.get("/productDetail/:id", productController.getProductDetail);
router.get("/category/:id", productController.getProductsByCategory);
router.get("/detail/all", productController.getAllProductsDetail);
router.get("/search", productController.searchProducts);

// ================= CREATE =================
router.post(
  "/",
  upload.fields([
    { name: "main_image", maxCount: 1 }, // ảnh chính
    { name: "images", maxCount: 10 }, // ảnh phụ
  ]),
  productController.createProduct,
);

// ================= UPDATE =================
router.put(
  "/:id",
  upload.fields([
    { name: "main_image", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  productController.editProduct,
);

// ================= DELETE =================
router.delete("/:id", productController.deleteProduct);

module.exports = router;
