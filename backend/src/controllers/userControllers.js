import bcrypt from "bcrypt";
import User from "../models/User.js";

// GET /api/users/me
export const authMe = async (req, res) => {
  try {
    const userId = req.user.userId ?? req.user._id;
    const user = await User.findById(userId).select("-hashPassword");
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json({ user });
  } catch (error) {
    console.error("authMe:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// PUT /api/users/me
export const updateMe = async (req, res) => {
  try {
    const userId = req.user.userId ?? req.user._id;
    const { displayName, phone, bio } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { displayName, phone, bio },
      { new: true, runValidators: true }
    ).select("-hashPassword");

    res.json({ user, message: "Cập nhật thành công" });
  } catch (error) {
    console.error("updateMe:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// PUT /api/users/me/password
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.userId ?? req.user._id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Mật khẩu mới phải ít nhất 6 ký tự" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });

    const isCorrect = await bcrypt.compare(currentPassword, user.hashPassword);
    if (!isCorrect) {
      return res.status(400).json({ message: "Mật khẩu hiện tại không đúng" });
    }

    user.hashPassword = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    console.error("changePassword:", error);
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};

// PUT /api/users/me/avatar
export const updateAvatar = async (req, res) => {
  try {
    const userId = req.user.userId ?? req.user._id;
    if (!req.file) return res.status(400).json({ message: "Vui lòng upload ảnh" });

    const user = await User.findByIdAndUpdate(
      userId,
      { avatarUrl: req.file.path, avatarId: req.file.filename },
      { new: true }
    ).select("-hashPassword");

    res.json({ user, message: "Đã cập nhật ảnh đại diện" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi máy chủ" });
  }
};