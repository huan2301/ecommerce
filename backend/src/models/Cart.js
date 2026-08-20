import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String, required: true },
    color: { type: String, required: true },
    price: { type: Number, required: true }, // snapshot giá lúc thêm
}, { _id: false });

const cartSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
}, { timestamps: true });

cartSchema.virtual("total").get(function () {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

export default mongoose.model("Cart", cartSchema);