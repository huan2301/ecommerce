import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const protectedRoute = (req, res, next) => {

   const authHeader = req.headers.authorization;

   if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Chưa đăng nhập" });
    }

    const token = authHeader.split(' ')[1];

  try {

   const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc hết hạn" });
  }
};

export const adminRoute = (req, res, next) => {
    if (!req.user?.admin) {
        return res.status(403).json({ message: "Không có quyền admin" });
    }
    next();
};