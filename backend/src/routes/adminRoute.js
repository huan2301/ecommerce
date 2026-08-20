import express from "express";
import { adminRoute } from "../middlewares/authMiddleware.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";

const router = express.Router();
// Tất cả routes trong file này đều cần adminRoute middleware

// ─── STATS ────────────────────────────────────────────────
router.get("/stats", adminRoute, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth     = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      revenueThis, revenueLast,
      ordersThis,  ordersLast,
      usersThis,   usersLast,
      products,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: "delivered", createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: "delivered", createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } }),
      User.countDocuments({ admin: false, createdAt: { $gte: startOfMonth } }),
      User.countDocuments({ admin: false, createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } }),
      Product.countDocuments({ isActive: true }),
    ]);

    const revenue     = revenueThis[0]?.total ?? 0;
    const lastRevenue = revenueLast[0]?.total ?? 0;
    const pct = (curr, prev) =>
      prev === 0 ? 0 : Math.round(((curr - prev) / prev) * 100);

    res.json({
      revenue,
      revenueChange: pct(revenue, lastRevenue),
      orders:        ordersThis,
      ordersChange:  pct(ordersThis, ordersLast),
      users:         usersThis,
      usersChange:   pct(usersThis, usersLast),
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── REVENUE CHART ────────────────────────────────────────
router.get("/revenue", adminRoute, async (req, res) => {
  try {
    const { range = "30d" } = req.query;
    const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const data = await Order.aggregate([
      {
        $match: {
          createdAt:   { $gte: startDate },
          orderStatus: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id:     { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$total" },
          orders:  { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: "$_id", revenue: 1, orders: 1 } },
    ]);

    res.json(data);
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── TOP PRODUCTS ─────────────────────────────────────────
router.get("/top-products", adminRoute, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort("-sold")
      .limit(5)
      .select("name sold");
    res.json(products.map(p => ({ name: p.name, sold: p.sold })));
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── ORDER STATS (PIE) ────────────────────────────────────
router.get("/order-stats", adminRoute, async (req, res) => {
  try {
    const labelMap = {
      pending:   "Chờ xác nhận",
      confirmed: "Đã xác nhận",
      shipping:  "Đang giao",
      delivered: "Đã nhận",
      cancelled: "Đã hủy",
    };
    const stats = await Order.aggregate([
      { $group: { _id: "$orderStatus", value: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", value: 1 } },
    ]);
    res.json(stats.map(s => ({ ...s, name: labelMap[s.name] ?? s.name })));
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── ORDERS ───────────────────────────────────────────────
router.get("/orders", adminRoute, async (req, res) => {
  try {
    const { page = 1, limit = 15, status, search } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    if (search) {
      filter.$or = [
        { "shippingAddress.fullName": { $regex: search, $options: "i" } },
        { "shippingAddress.phone":    { $regex: search, $options: "i" } },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort("-createdAt")
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    res.json({ orders, total });
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

router.patch("/orders/:id/status", adminRoute, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ["pending", "confirmed", "shipping", "delivered", "cancelled"];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    res.json(order);
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── USERS ────────────────────────────────────────────────
router.get("/users", adminRoute, async (req, res) => {
  try {
    const { page = 1, limit = 15, search } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { displayName: { $regex: search, $options: "i" } },
        { email:       { $regex: search, $options: "i" } },
        { phone:       { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-hashPassword")
        .sort("-createdAt")
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({ users, total });
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

router.patch("/users/:id/role", adminRoute, async (req, res) => {
  try {
    const { admin } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { admin },
      { new: true }
    ).select("-hashPassword");
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json(user);
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// ─── REVIEWS ──────────────────────────────────────────────
router.get("/reviews", adminRoute, async (req, res) => {
  try {
    const { page = 1, limit = 15, rating } = req.query;
    const filter = {};
    if (rating) filter.rating = Number(rating);

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate("product", "name images slug")
        .populate("user",    "displayName avatarUrl email")
        .sort("-createdAt")
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit)),
      Review.countDocuments(filter),
    ]);

    res.json({ reviews, total });
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

router.delete("/reviews/:id", adminRoute, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: "Không tìm thấy đánh giá" });

    // Cập nhật lại averageRating của sản phẩm
    const stats = await Review.aggregate([
      { $match: { product: review.product } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    await Product.findByIdAndUpdate(review.product, {
      averageRating: stats[0]?.avg?.toFixed(1) ?? 0,
      reviewCount:   stats[0]?.count ?? 0,
    });

    res.json({ message: "Đã xóa đánh giá" });
  } catch {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

export default router;