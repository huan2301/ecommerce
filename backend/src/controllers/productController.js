import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { cloudinary } from "../middlewares/upload.js";
import slugify from "slugify";

export const getProducts = async (req, res) => {
    try {
        const {
            page = 1, limit = 12, category, minPrice, maxPrice,
            sort = "-createdAt", search, size, color,
        } = req.query;

        const filter = { isActive: true };
        if (category) filter.category = category;
        if (minPrice || maxPrice) filter.price = {};
        if (minPrice) filter.price.$gte = Number(minPrice);
        if (maxPrice) filter.price.$lte = Number(maxPrice);
        if (search) filter.$text = { $search: search };
        if (size) filter["variants.size"] = size;
        if (color) filter["variants.color"] = color;

        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate("category", "name slug")
                .sort(sort)
                .skip(skip)
                .limit(Number(limit))
                .select("-__v"),
            Product.countDocuments(filter),
        ]);

        res.json({ products, total, page: Number(page), totalPages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const getProductBySlug = async (req, res) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug, isActive: true })
            .populate("category", "name slug");
        if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
        res.json(product);
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const createProduct = async (req, res) => {
    try {
        const { name, description, price, discountPrice, category, variants, tags } = req.body;
        const slug = slugify(name, { lower: true, strict: true });
        const images = req.files?.map(f => ({ url: f.path, publicId: f.filename })) || [];

        const product = await Product.create({
            name, slug, description, price, discountPrice,
            category, variants: JSON.parse(variants || "[]"),
            tags: tags ? tags.split(",").map(t => t.trim()) : [],
            images,
        });
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
        res.json(product);
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Không tìm thấy" });

        // Xóa ảnh trên Cloudinary
        await Promise.all(product.images.map(img => cloudinary.uploader.destroy(img.publicId)));
        await product.deleteOne();
        res.json({ message: "Đã xóa sản phẩm" });
    } catch {
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};