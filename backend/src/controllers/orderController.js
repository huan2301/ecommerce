import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

export const createOrder = async (req, res) => {
    try {
        const { shippingAddress, paymentMethod = "cod", note } = req.body;
        const cart = await Cart.findOne({ userId: req.user.userId })
            .populate("items.product");

        if (!cart || cart.items.length === 0)
            return res.status(400).json({ message: "Giỏ hàng trống" });

        const items = cart.items.map(i => ({
            product: i.product._id,
            name: i.product.name,
            image: i.product.images[0]?.url || "",
            size: i.size,
            color: i.color,
            quantity: i.quantity,
            price: i.price,
        }));

        const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
        const shippingFee = subtotal >= 500000 ? 0 : 30000; // Free ship > 500k
        const total = subtotal + shippingFee;

        const order = await Order.create({
            userId: req.user.userId,
            items, shippingAddress, paymentMethod, note,
            subtotal, shippingFee, total,
        });

        // Cập nhật số lượng bán & tồn kho
        await Promise.all(items.map(item =>
            Product.findByIdAndUpdate(item.product, {
                $inc: {
                    sold: item.quantity,
                    "variants.$[v].stock": -item.quantity,
                },
            }, {
                arrayFilters: [{ "v.size": item.size, "v.color": item.color }],
            })
        ));

        // Xóa giỏ hàng sau khi đặt
        await Cart.findOneAndUpdate({ userId: req.user.userId }, { items: [] });

        res.status(201).json({ message: "Đặt hàng thành công", orderId: order._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;
        const filter = { userId: req.user.userId };
        if (status) filter.orderStatus = status;

        const orders = await Order.find(filter)
            .sort("-createdAt")
            .skip((page - 1) * limit)
            .limit(Number(limit));
        const total = await Order.countDocuments(filter);
        res.json({ orders, total });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            userId: req.user.userId,
        });
        if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        res.json(order);
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!order) return res.status(404).json({ message: "Không tìm thấy đơn" });
        if (!["pending", "confirmed"].includes(order.orderStatus))
            return res.status(400).json({ message: "Không thể hủy đơn ở trạng thái này" });

        order.orderStatus = "cancelled";
        await order.save();
        res.json({ message: "Đã hủy đơn hàng" });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};