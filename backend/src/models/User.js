import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    hashPassword: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    displayName: {
        type: String,
        required: true,
        trim: true,
    },
    avatarUrl: {
        type: String, // link đến ảnh đại diện
    },
    avatarId: {
        type: String,   // ID của ảnh đại diện trên Cloudinary (nếu sử dụng)
    },
    phone: {
        type: String,
        sparse: true,
    },
    admin: {
        type: Boolean,
        required: true,
        default: false,
    },
    
}, { timestamps: true, });


export default mongoose.models.User || mongoose.model("User", userSchema);