import crypto from "crypto";
import bcrypt from "bcrypt";
import User from "../models/user.js";
import PasswordReset from "../models/PasswordReset.js";
import { sendResetEmail, sendOtpEmail } from "../utils/mailer.js";

// ── Helpers ───────────────────────────────────────────────────
const generateOTP  = () => Math.floor(100000 + Math.random() * 900000).toString();
const generateToken = () => crypto.randomBytes(32).toString("hex");

// ── POST /api/auth/forgot-password ────────────────────────────
// Body: { identifier } — email hoặc số điện thoại
export const forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier?.trim()) {
      return res.status(400).json({ message: "Vui lòng nhập email hoặc số điện thoại" });
    }

    const isPhone = /^(0|\+84)[0-9]{8,10}$/.test(identifier.trim());
    const isEmail = /\S+@\S+\.\S+/.test(identifier.trim());

    if (!isPhone && !isEmail) {
      return res.status(400).json({ message: "Email hoặc số điện thoại không hợp lệ" });
    }

    // Tìm user
    const filter = isEmail
      ? { email: identifier.toLowerCase().trim() }
      : { phone: identifier.trim() };

    const user = await User.findOne(filter);

    // Luôn trả về 200 dù user không tồn tại (tránh lộ thông tin)
    if (!user) {
      return res.status(200).json({
        message: "Nếu tài khoản tồn tại, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu.",
        type: isEmail ? "email" : "phone",
      });
    }

    // Xóa token cũ chưa dùng
    await PasswordReset.deleteMany({ userId: user._id, used: false });

    if (isEmail) {
      // ── Email flow: gửi link ──
      const token     = generateToken();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 phút

      await PasswordReset.create({
        userId: user._id,
        token,
        type: "email",
        expiresAt,
      });

      const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
      await sendResetEmail({
        to:       user.email,
        name:     user.displayName,
        resetUrl,
      });

      return res.status(200).json({
        message:   "Đã gửi link đặt lại mật khẩu qua email. Kiểm tra hộp thư của bạn.",
        type:      "email",
        maskedTo:  maskEmail(user.email),
      });

    } else {
      // ── Phone flow: gửi OTP ──
      const otp       = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

      await PasswordReset.create({
        userId: user._id,
        token:  otp,  // lưu OTP như token
        type:   "phone",
        expiresAt,
      });

      // Thực tế: gửi SMS qua Twilio/ESMS/Viettel...
      // Hiện tại gửi qua email dự phòng nếu có email
      if (user.email) {
        await sendOtpEmail({
          to:   user.email,
          name: user.displayName,
          otp,
        });
      }

      // DEV: log OTP ra console
      if (process.env.NODE_ENV === "development") {
        console.log(`📱 OTP cho ${identifier}: ${otp}`);
      }

      return res.status(200).json({
        message:   "Đã gửi mã OTP. Kiểm tra tin nhắn hoặc email của bạn.",
        type:      "phone",
        maskedTo:  maskPhone(identifier),
      });
    }
  } catch (error) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// ── POST /api/auth/verify-otp ─────────────────────────────────
// Body: { identifier, otp }
export const verifyOtp = async (req, res) => {
  try {
    const { identifier, otp } = req.body;
    if (!identifier || !otp) {
      return res.status(400).json({ message: "Thiếu thông tin" });
    }

    const user = await User.findOne({ phone: identifier.trim() });
    if (!user) return res.status(404).json({ message: "Không tìm thấy tài khoản" });

    const record = await PasswordReset.findOne({
      userId:  user._id,
      token:   otp,
      type:    "phone",
      used:    false,
    });

    if (!record) return res.status(400).json({ message: "Mã OTP không hợp lệ" });
    if (record.expiresAt < new Date()) return res.status(400).json({ message: "Mã OTP đã hết hạn" });

    // Tạo temp token để dùng trong bước đặt lại password
    const tempToken = generateToken();
    record.token = tempToken;
    record.type  = "email"; // dùng lại flow email
    record.expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await record.save();

    res.json({ message: "Xác thực OTP thành công", token: tempToken });
  } catch (error) {
    console.error("verifyOtp error:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// ── POST /api/auth/reset-password ────────────────────────────
// Body: { token, newPassword }
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: "Thiếu token hoặc mật khẩu mới" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const record = await PasswordReset.findOne({ token, used: false });
    if (!record) return res.status(400).json({ message: "Link hoặc token không hợp lệ" });
    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "Link đã hết hạn. Vui lòng yêu cầu lại." });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(record.userId, { hashPassword: hashed });

    // Đánh dấu đã dùng + xóa tất cả session
    record.used = true;
    await record.save();

    // Xóa tất cả sessions để buộc đăng nhập lại
    const Session = (await import("../models/session.js")).default;
    await Session.deleteMany({ userId: record.userId });

    res.json({ message: "Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại." });
  } catch (error) {
    console.error("resetPassword error:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// ── GET /api/auth/verify-reset-token/:token ───────────────────
export const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;
    const record = await PasswordReset.findOne({ token, used: false }).populate("userId", "displayName email");
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ valid: false, message: "Token không hợp lệ hoặc đã hết hạn" });
    }
    res.json({ valid: true, name: record.userId.displayName });
  } catch {
    res.status(500).json({ valid: false });
  }
};

// ── Helpers ───────────────────────────────────────────────────
const maskEmail = (email) => {
  const [name, domain] = email.split("@");
  const masked = name.length <= 2
    ? name[0] + "***"
    : name.slice(0, 2) + "*".repeat(name.length - 2);
  return `${masked}@${domain}`;
};

const maskPhone = (phone) => {
  return phone.slice(0, 3) + "****" + phone.slice(-3);
};