import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.userId })
            .populate("items.product", "name images price discountPrice variants isActive");
        if (!cart) return res.json({ items: [], total: 0 });

        // Lọc sản phẩm đã bị xóa
        const validItems = cart.items.filter(i => i.product?.isActive);
        const total = validItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        res.json({ items: validItems, total });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1, size, color } = req.body;
        const product = await Product.findById(productId);
        if (!product || !product.isActive)
            return res.status(404).json({ message: "Sản phẩm không tồn tại" });

        // Kiểm tra tồn kho
        const variant = product.variants.find(v => v.size === size && v.color === color);
        if (!variant || variant.stock < quantity)
            return res.status(400).json({ message: "Không đủ hàng trong kho" });

        const price = product.discountPrice || product.price;
        let cart = await Cart.findOne({ userId: req.user.userId });
        if (!cart) cart = new Cart({ userId: req.user.userId, items: [] });

        const idx = cart.items.findIndex(
            i => i.product.toString() === productId && i.size === size && i.color === color
        );
        if (idx > -1) {
            cart.items[idx].quantity += quantity;
        } else {
            cart.items.push({ product: productId, quantity, size, color, price });
        }

        await cart.save();
        res.json({ message: "Đã thêm vào giỏ hàng" });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const { productId, size, color, quantity } = req.body;
        const cart = await Cart.findOne({ userId: req.user.userId });
        if (!cart) return res.status(404).json({ message: "Giỏ hàng trống" });

        const idx = cart.items.findIndex(
            i => i.product.toString() === productId && i.size === size && i.color === color
        );
        if (idx === -1) return res.status(404).json({ message: "Không tìm thấy sản phẩm trong giỏ" });

        if (quantity <= 0) {
            cart.items.splice(idx, 1);
        } else {
            cart.items[idx].quantity = quantity;
        }

        await cart.save();
        res.json({ message: "Đã cập nhật giỏ hàng" });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndUpdate({ userId: req.user.userId }, { items: [] });
        res.json({ message: "Đã xóa giỏ hàng" });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};