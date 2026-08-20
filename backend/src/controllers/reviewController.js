import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

export const createReview = async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;

        // Kiểm tra đã mua hàng chưa
        const hasBought = await Order.findOne({
            userId: req.user.userId,
            "items.product": productId,
            orderStatus: "delivered",
        });
        if (!hasBought)
            return res.status(403).json({ message: "Bạn cần mua sản phẩm trước khi đánh giá" });

        const review = await Review.create({
            product: productId, user: req.user.userId, rating, comment,
        });

        // Cập nhật điểm TB của sản phẩm
        const stats = await Review.aggregate([
            { $match: { product: review.product } },
            { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
        ]);
        await Product.findByIdAndUpdate(productId, {
            averageRating: stats[0]?.avg.toFixed(1) || 0,
            reviewCount: stats[0]?.count || 0,
        });

        res.status(201).json(review);
    } catch (error) {
        if (error.code === 11000)
            return res.status(409).json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate("user", "displayName avatarUrl")
            .sort("-createdAt");
        res.json(reviews);
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};