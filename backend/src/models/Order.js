import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    image: String,
    size: String,
    color: String,
    quantity: Number,
    price: Number,
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [orderItemSchema],
    shippingAddress: {
        fullName: String,
        phone: String,
        address: String,
        ward: String,
        district: String,
        city: String,
    },
    paymentMethod: { type: String, enum: ["cod", "vnpay"], default: "cod" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    orderStatus: {
        type: String,
        enum: ["pending", "confirmed", "shipping", "delivered", "cancelled"],
        default: "pending",
    },
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 30000 },
    total: { type: Number, required: true },
    note: String,
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);