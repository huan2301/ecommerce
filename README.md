# AnyF — Nền tảng thương mại điện tử thời trang

AnyF là ứng dụng thương mại điện tử thời trang full-stack, hỗ trợ khách hàng duyệt sản phẩm, quản lý giỏ hàng, đặt hàng và theo dõi đơn hàng. Quản trị viên có thể quản lý sản phẩm, danh mục, người dùng, đánh giá và xem số liệu tổng quan.

## Tính năng chính

- Đăng ký, đăng nhập, xác thực OTP và đặt lại mật khẩu.
- Duyệt, tìm kiếm và xem chi tiết sản phẩm theo danh mục.
- Quản lý biến thể sản phẩm theo kích thước, màu sắc và tồn kho.
- Giỏ hàng, thanh toán/đặt hàng và theo dõi trạng thái đơn hàng.
- Đánh giá sản phẩm.
- Trang quản trị cho sản phẩm, danh mục, đơn hàng, người dùng, đánh giá và phân tích.
- Tải ảnh sản phẩm lên Cloudinary.
- Gửi email phục vụ xác thực và đặt lại mật khẩu.

## Công nghệ sử dụng

### Frontend

- React 19 và TypeScript
- Vite
- React Router
- Zustand
- Axios
- Tailwind CSS, Radix UI và Lucide Icons
- Recharts

### Backend

- Node.js và Express 5
- MongoDB với Mongoose
- JWT và cookie để xác thực
- Cloudinary để lưu trữ hình ảnh
- Nodemailer để gửi email

## Cấu trúc dự án

```text
AnyF/
├── backend/
│   ├── src/
│   │   ├── controllers/   # Xử lý nghiệp vụ
│   │   ├── middlewares/   # Xác thực và upload
│   │   ├── models/        # Mô hình MongoDB
│   │   ├── routes/        # API routes
│   │   ├── scripts/       # Script seed dữ liệu
│   │   └── server.js      # Điểm khởi chạy API
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Component dùng chung
│   │   ├── pages/         # Các trang người dùng và quản trị
│   │   ├── services/      # Gọi API
│   │   ├── stores/        # State management
│   │   └── routes/        # Khai báo routes
│   └── package.json
└── README.md
```

## Yêu cầu môi trường

- Node.js 18 trở lên
- npm
- MongoDB local hoặc MongoDB Atlas
- Tài khoản Cloudinary nếu sử dụng upload ảnh
- Tài khoản Gmail và App Password nếu sử dụng chức năng gửi email

## Cài đặt

### 1. Cài dependencies

Mở hai terminal tại thư mục gốc:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

### 2. Cấu hình biến môi trường

Tạo file `backend/.env`:

```env
PORT=5001
MONGODB_CONNECTIONSTRING=mongodb://127.0.0.1:27017/anyf
CLIENT_URL=http://localhost:5173
ACCESS_TOKEN_SECRET=thay-bang-chuoi-bi-mat-dai

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

MAIL_USER=your-email@gmail.com
MAIL_PASS=your-gmail-app-password
```

Không commit file `.env` hoặc đưa các secret lên repository.

### 3. Nạp dữ liệu mẫu (tùy chọn)

Script seed sử dụng biến `MONGO_URI`. Nếu không khai báo, script sẽ dùng MongoDB local tại `mongodb://localhost:27017/ecommerce`.

```bash
cd backend
npm run seed
```

Tài khoản mẫu được tạo bởi seed:

```text
Admin: admin@moji.vn
Mật khẩu: 123456
```

> Chỉ sử dụng tài khoản và mật khẩu mẫu trong môi trường phát triển. Lệnh `npm run seed` sẽ xóa dữ liệu hiện có trong các collection được seed.

## Chạy dự án

### Backend

```bash
cd backend
npm run dev
```

API mặc định chạy tại `http://localhost:5001`.

### Frontend

```bash
cd frontend
npm run dev
```

Ứng dụng mặc định chạy tại `http://localhost:5173`.

## Các API chính

| Nhóm | Prefix |
|---|---|
| Xác thực | `/api/auth` |
| Sản phẩm | `/api/products` |
| Danh mục | `/api/categories` |
| Đánh giá | `/api/reviews` |
| Người dùng | `/api/users` |
| Giỏ hàng | `/api/cart` |
| Đơn hàng | `/api/orders` |
| Quản trị | `/api/admin` |

## Scripts

### Backend

```bash
npm start       # Chạy production
npm run dev     # Chạy development với nodemon
npm run seed    # Xóa và tạo dữ liệu mẫu
```

### Frontend

```bash
npm run dev     # Chạy Vite development server
npm run build   # Kiểm tra TypeScript và build production
npm run lint    # Kiểm tra lỗi ESLint
npm run preview # Preview bản build
```

## Ghi chú triển khai

- Backend cần được kết nối tới MongoDB trước khi khởi động server.
- Khi frontend và backend chạy khác domain, cần cập nhật `CLIENT_URL` và cấu hình CORS tương ứng.
- Trong production, nên dùng secret riêng, bật HTTPS và thay đổi toàn bộ tài khoản mẫu.

## Bản quyền

Đây là dự án phục vụ mục đích học tập và phát triển nội bộ.
