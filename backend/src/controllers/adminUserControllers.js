import User from "../models/User.js";

const assertAdmin = (req) => {
  if (!req.user?.admin) {
    const err = new Error("Khong co quyen admin");
    err.statusCode = 403;
    throw err;
  }
};

export const adminListUsers = async (req, res) => {
  try {
    assertAdmin(req);

    const { page = 1, limit = 20 } = req.query;
    const p = Number(page);
    const l = Number(limit);

    const skip = (p - 1) * l;

    const [users, total] = await Promise.all([
      User.find(
        {},
        "username email displayName avatarUrl phone admin createdAt updatedAt",
      )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(l),
      User.countDocuments(),
    ]);

    return res.status(200).json({
      users,
      total,
      page: p,
      limit: l,
    });
  } catch (err) {
    const status = err?.statusCode || 500;
    return res.status(status).json({ message: err?.message || "Loi server" });
  }
};

export const adminUpdateUser = async (req, res) => {
  try {
    assertAdmin(req);

    const { id } = req.params;
    const { displayName, phone, bio, avatarUrl, admin } = req.body;

    // Không cho phép sửa hashPassword từ admin endpoint này
    const updated = await User.findByIdAndUpdate(
      id,
      {
        ...(displayName !== undefined ? { displayName } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        ...(admin !== undefined ? { admin } : {}),
      },
      { new: true, runValidators: true, context: "query" },
    ).select(
      "username email displayName avatarUrl phone admin bio createdAt updatedAt",
    );

    if (!updated)
      return res.status(404).json({ message: "Khong tim thay user" });

    return res.status(200).json({ user: updated });
  } catch (err) {
    const status = err?.statusCode || 500;
    return res.status(status).json({ message: err?.message || "Loi server" });
  }
};

export const adminDeleteUser = async (req, res) => {
  try {
    assertAdmin(req);

    const { id } = req.params;

    if (req.user?.userId === id || req.user?._id === id) {
      return res.status(400).json({ message: "Khong the xoa chinh minh" });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ message: "Khong tim thay user" });

    return res.status(200).json({ message: "Da xoa user" });
  } catch (err) {
    const status = err?.statusCode || 500;
    return res.status(status).json({ message: err?.message || "Loi server" });
  }
};

export const adminSetAdminRole = async (req, res) => {
  try {
    assertAdmin(req);

    const { id } = req.params;
    const { admin } = req.body;

    const updated = await User.findByIdAndUpdate(
      id,
      { admin: Boolean(admin) },
      { new: true, runValidators: true },
    ).select(
      "username email displayName avatarUrl phone admin createdAt updatedAt",
    );

    if (!updated)
      return res.status(404).json({ message: "Khong tim thay user" });

    return res.status(200).json({ user: updated });
  } catch (err) {
    const status = err?.statusCode || 500;
    return res.status(status).json({ message: err?.message || "Loi server" });
  }
};
