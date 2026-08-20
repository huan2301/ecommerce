import express from "express";
import Category from "../models/Category.js";
import { protectedRoute, adminRoute } from "../middlewares/authMiddleware.js";
import slugify from "slugify";

const router = express.Router();

// GET /api/categories — public
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort("name");
    res.json(categories);
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// GET /api/categories/:id — public
router.get("/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Không tìm thấy danh mục" });
    res.json(category);
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// POST /api/categories — admin
router.post("/", protectedRoute, adminRoute, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Tên danh mục là bắt buộc" });

    const slug = slugify(name, { lower: true, strict: true, locale: "vi" });

    const exists = await Category.findOne({ slug });
    if (exists) return res.status(409).json({ message: "Danh mục đã tồn tại" });

    const category = await Category.create({ name, slug, description });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/categories/:id — admin
router.put("/:id", protectedRoute, adminRoute, async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, description },
      { new: true, runValidators: true }
    );
    if (!category) return res.status(404).json({ message: "Không tìm thấy danh mục" });
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/categories/:id — admin
router.delete("/:id", protectedRoute, adminRoute, async (req, res) => {
  try {
    // Kiểm tra có sản phẩm đang dùng danh mục này không
    const Product = (await import("../models/Product.js")).default;
    const count = await Product.countDocuments({ category: req.params.id });
    if (count > 0) {
      return res.status(400).json({
        message: `Không thể xóa — danh mục đang có ${count} sản phẩm`
      });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa danh mục" });
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

export default router;