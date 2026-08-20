import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    size: { type: String, required: true },   // S, M, L, XL
    color: { type: String, required: true },  // Red, Blue...
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String },
}, { _id: false });

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    images: [{ url: String, publicId: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    variants: [variantSchema],
    tags: [String],
    sold: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });

export default mongoose.model("Product", productSchema);