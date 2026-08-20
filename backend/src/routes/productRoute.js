import express from "express";
import { getProducts, getProductBySlug, createProduct, updateProduct, deleteProduct } from "../controllers/productController.js";
import { protectedRoute, adminRoute } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/upload.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:slug", getProductBySlug);
router.post("/", protectedRoute, adminRoute, upload.array("images", 5), createProduct);
router.put("/:id", protectedRoute, adminRoute, updateProduct);
router.delete("/:id", protectedRoute, adminRoute, deleteProduct);

export default router;