import brcypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/user.js';
import Session from '../models/session.js';

const ACCESS_TOKEN_TTL = '30m'; // Thời gian sống của access token
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000; // Thời gian sống của refresh token (14 ngày)

export const signUp = async (req, res) => {
    try {
        const { username, email, password, phone, firstName, lastName } = req.body;

        if (!username || !email || !password || !phone || !firstName || !lastName) {
            return res.status(400).json({
                message: 
                "Không thể thiếu username, password, email, phone, firsName, lastName"
            });
        }

        // Kiểm tra xem người dùng đã tồn tại chưa
        const duplicateUser = await User.findOne({ $or: [{ username }, { email }, { phone }] });
        if (duplicateUser) {
            // TÁCH LỖI CHI TIẾT:
            if (duplicateUser.username === username) {
                return res.status(409).json({ message: "Tên đăng nhập này đã có người sử dụng." });
            }
            if (duplicateUser.email === email) {
                return res.status(409).json({ message: "Email này đã được đăng ký." });
            }
            if (duplicateUser.phone === phone) {
                return res.status(409).json({ message: "Số điện thoại này đã được đăng ký." });
            }
        }

        // Hash mật khẩu
        const hashPassword = await brcypt.hash(password, 10);

        // Tạo người dùng mới
        await User.create({
            username,
            email,
            phone,
            hashPassword,
            displayName: `${firstName} ${lastName}`,
        });

        // Trả về phản hồi thành công
        res.status(201).json({ message: "Đăng ký thành công" });

    } catch (error) {
        console.error("Lỗi đăng ký người dùng:", error);
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
};

export const signIn = async (req, res) => {
    try {
        // Lấy thông tin đăng nhập từ yêu cầu
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({ message: "Thiếu thông tin đăng nhập hoặc mật khẩu" });
        }

        // Tìm người dùng theo username hoặc email
        const user = await User.findOne({ 
            $or: [
                { username: identifier }, 
                { email: identifier }, 
                { phone: identifier }
            ] 
        });

        if (!user) {
            return res.status(401).json({ message: "Tài khoản hoặc mật khẩu không chính xác" });
        }

        // So sánh mật khẩu
        const passwordCorrect = await brcypt.compare(password, user.hashPassword);

        if (!passwordCorrect) {
            return res.status(401).json({ message: "Tài khoản hoặc mật khẩu không chính xác" });
        }

        // Tạo access token
        const accessToken = jwt.sign(
            { userId: user._id, admin: user.admin },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: ACCESS_TOKEN_TTL }
        );

        // Tạo refresh token
        const refreshToken = crypto.randomBytes(64).toString('hex');

        // Lưu refresh token vào cơ sở dữ liệu
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
        });

        // Trả về phản hồi
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            maxAge: REFRESH_TOKEN_TTL,
        });


        return res.status(200).json({ message: `Đăng nhập người dùng ${user.displayName} thành công`, accessToken });

    } catch (error) {
        console.error("Lỗi đăng nhập người dùng:", error);
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
}

export const signOut = async (req, res) => {
    try {
        // Xoa refresh token
        const token = req.cookies?.refreshToken;

        if(token) {
            // Nếu không có token, trả về phản hồi thành công (đã đăng xuất)
            await Session.deleteOne({ refreshToken: token });

            // Xoa cookie
            res.clearCookie('refreshToken');
        }

        return res.status(200).json({ message: "Đăng xuất thành công" });
    } catch (error) {
        console.error("Lỗi đăng xuất người dùng:", error);
        res.status(500).json({ message: "Lỗi máy chủ" });
    }
}

export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "Token không tồn tại." });
    }

    // so với refresh token trong db
    const session = await Session.findOne({ refreshToken: token });

    if (!session) {
      return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
    }

   if (session.expiresAt < new Date()) {
      await Session.deleteOne({ _id: session._id });
      return res.status(403).json({ message: "Token đã hết hạn." });
    }


    const user = await User.findById(session.userId).select("admin");
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    
    // tạo access token mới
    const accessToken = jwt.sign(
      {
        userId: session.userId,
        admin: user.admin,
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: ACCESS_TOKEN_TTL }
    );

    // return
    return res.status(200).json({ accessToken });
  } catch (error) {
    console.error("Lỗi khi gọi refreshToken", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
};
