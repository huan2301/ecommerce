import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import slugify from "slugify";

dotenv.config();

// Models
import User     from "../models/User.js";
import Category from "../models/Category.js";
import Product  from "../models/Product.js";
import Order    from "../models/Order.js";
import Review   from "../models/Review.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce";

// ── Data ──────────────────────────────────────────────────

const CATEGORIES = [
  { name: "Áo",       description: "Các loại áo thời trang" },
  { name: "Quần",     description: "Các loại quần thời trang" },
  { name: "Váy",      description: "Váy và đầm thời trang" },
  { name: "Phụ kiện", description: "Phụ kiện thời trang" },
  { name: "Giày dép", description: "Giày và dép thời trang" },
];

const SIZES  = ["S", "M", "L", "XL", "XXL"];
const COLORS = ["Đen", "Trắng", "Đỏ", "Xanh dương", "Xanh lá"];

const PRODUCT_TEMPLATES = [
  { name: "Áo thun basic unisex",     basePrice: 199000,  cat: "Áo"  },
  { name: "Áo sơ mi trắng công sở",  basePrice: 350000,  cat: "Áo"  },
  { name: "Áo hoodie oversize",       basePrice: 450000,  cat: "Áo"  },
  { name: "Áo polo nam classic",      basePrice: 280000,  cat: "Áo"  },
  { name: "Áo croptop nữ",           basePrice: 159000,  cat: "Áo"  },
  { name: "Quần jean slim fit",       basePrice: 420000,  cat: "Quần"},
  { name: "Quần short cargo",         basePrice: 299000,  cat: "Quần"},
  { name: "Quần tây âu công sở",     basePrice: 380000,  cat: "Quần"},
  { name: "Quần legging nữ",          basePrice: 179000,  cat: "Quần"},
  { name: "Váy midi floral",          basePrice: 389000,  cat: "Váy" },
  { name: "Váy mini denim",           basePrice: 299000,  cat: "Váy" },
  { name: "Đầm maxi boho",            basePrice: 520000,  cat: "Váy" },
  { name: "Mũ bucket canvas",         basePrice: 120000,  cat: "Phụ kiện" },
  { name: "Túi tote vải",             basePrice: 150000,  cat: "Phụ kiện" },
  { name: "Giày sneaker trắng",       basePrice: 680000,  cat: "Giày dép" },
  { name: "Dép quai hậu nữ",         basePrice: 250000,  cat: "Giày dép" },
];

// ── Helpers ───────────────────────────────────────────────

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomVariants = () => {
  const variants = [];
  const usedSizes  = SIZES.slice(0, rand(2, 4));
  const usedColors = COLORS.slice(0, rand(1, 3));
  for (const size of usedSizes) {
    for (const color of usedColors) {
      variants.push({
        size,
        color,
        stock: rand(0, 50),
        sku: `SKU-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      });
    }
  }
  return variants;
};

const randomDaysAgo = (max) => {
  const d = new Date();
  d.setDate(d.getDate() - rand(0, max));
  return d;
};

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
  "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600",
  "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600",
  "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600",
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600",
];

// ── Main seed ─────────────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Kết nối MongoDB thành công");

    // ── Clear existing data ──────────────────────────────
    console.log("🗑️  Xóa dữ liệu cũ...");
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ]);

    // ── Users ────────────────────────────────────────────
    console.log("👥 Tạo người dùng...");
    const hashPw = await bcrypt.hash("123456", 10);

    const adminUser = await User.create({
      username:     "admin",
      email:        "admin@moji.vn",
      phone:        "0900000000",
      hashPassword: hashPw,
      displayName:  "Admin MOJI",
      admin:        true,
    });

    const customers = await User.insertMany(
      Array.from({ length: 20 }, (_, i) => ({
        username:     `user${i + 1}`,
        email:        `user${i + 1}@gmail.com`,
        phone:        `09${String(rand(10000000, 99999999))}`,
        hashPassword: hashPw,
        displayName:  `Khách hàng ${i + 1}`,
        admin:        false,
        createdAt:    randomDaysAgo(90),
      }))
    );

    console.log(`   ✓ 1 admin + ${customers.length} khách hàng`);

    // ── Categories ───────────────────────────────────────
    console.log("📁 Tạo danh mục...");
    const categoryDocs = await Category.insertMany(
      CATEGORIES.map(c => ({
        ...c,
        slug: slugify(c.name, { lower: true, strict: true }),
      }))
    );
    const catMap = Object.fromEntries(categoryDocs.map(c => [c.name, c._id]));
    console.log(`   ✓ ${categoryDocs.length} danh mục`);

    // ── Products ─────────────────────────────────────────
    console.log("👕 Tạo sản phẩm...");
    const productDocs = await Product.insertMany(
      PRODUCT_TEMPLATES.map((t, i) => {
        const hasDiscount = Math.random() > 0.5;
        const sold = rand(0, 200);
        return {
          name:         t.name,
          slug:         slugify(t.name, { lower: true, strict: true }) + `-${i}`,
          description:  `${t.name} - chất liệu cao cấp, thoáng mát, phù hợp nhiều dịp mặc.`,
          price:        t.basePrice,
          discountPrice: hasDiscount
            ? Math.round(t.basePrice * (1 - rand(10, 30) / 100) / 1000) * 1000
            : undefined,
          images: [
            { url: PLACEHOLDER_IMAGES[i % PLACEHOLDER_IMAGES.length], publicId: `prod_${i}` },
          ],
          category: catMap[t.cat],
          variants: randomVariants(),
          tags:     [t.cat.toLowerCase(), "thoi-trang", "moji"],
          sold,
          isActive: true,
          createdAt: randomDaysAgo(60),
        };
      })
    );
    console.log(`   ✓ ${productDocs.length} sản phẩm`);

    // ── Orders ───────────────────────────────────────────
    console.log("📦 Tạo đơn hàng...");
    const statuses = ["pending","confirmed","shipping","delivered","delivered","delivered","cancelled"];
    const payMethods = ["cod", "cod", "cod", "vnpay"];

    const orderData = Array.from({ length: 50 }, (_, i) => {
      const customer  = pick(customers);
      const numItems  = rand(1, 4);
      const items = Array.from({ length: numItems }, () => {
        const p = pick(productDocs);
        const v = pick(p.variants);
        const qty = rand(1, 3);
        const price = p.discountPrice ?? p.price;
        return {
          product:  p._id,
          name:     p.name,
          image:    p.images[0]?.url ?? "",
          size:     v.size,
          color:    v.color,
          quantity: qty,
          price,
        };
      });

      const subtotal    = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const shippingFee = subtotal >= 500000 ? 0 : 30000;
      const total       = subtotal + shippingFee;
      const orderStatus = pick(statuses);
      const payMethod   = pick(payMethods);

      return {
        userId: customer._id,
        items,
        shippingAddress: {
          fullName: customer.displayName,
          phone:    customer.phone,
          address:  `${rand(1, 200)} Đường Nguyễn Văn ${String.fromCharCode(65 + rand(0, 25))}`,
          ward:     `Phường ${rand(1, 20)}`,
          district: `Quận ${rand(1, 12)}`,
          city:     pick(["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng"]),
        },
        paymentMethod: payMethod,
        paymentStatus: orderStatus === "delivered"
          ? (payMethod === "vnpay" ? "paid" : pick(["pending", "paid"]))
          : "pending",
        orderStatus,
        subtotal,
        shippingFee,
        total,
        createdAt: randomDaysAgo(60),
      };
    });

    const orderDocs = await Order.insertMany(orderData);
    console.log(`   ✓ ${orderDocs.length} đơn hàng`);

    // ── Reviews ──────────────────────────────────────────
    console.log("⭐ Tạo đánh giá...");
    const reviewData = [];
    const usedPairs  = new Set(); // tránh duplicate user-product

    const deliveredOrders = orderDocs.filter(o => o.orderStatus === "delivered");
    for (const order of deliveredOrders.slice(0, 30)) {
      const item = pick(order.items);
      const key  = `${order.userId}-${item.product}`;
      if (usedPairs.has(key)) continue;
      usedPairs.add(key);

      const rating = pick([3, 4, 4, 5, 5, 5]);
      reviewData.push({
        product: item.product,
        user:    order.userId,
        rating,
        comment: pick([
          "Sản phẩm rất đẹp, chất vải tốt!",
          "Mặc rất thoải mái, đúng size.",
          "Giao hàng nhanh, đóng gói cẩn thận.",
          "Màu sắc đẹp, giống ảnh.",
          "Chất lượng ổn với giá tiền.",
          "Mình rất hài lòng với sản phẩm này.",
          "Sẽ mua lại lần sau!",
          "Vải mềm, mặc mát.",
        ]),
        createdAt: randomDaysAgo(30),
      });
    }

    await Review.insertMany(reviewData);

    // Cập nhật averageRating cho từng sản phẩm
    for (const product of productDocs) {
      const stats = await Review.aggregate([
        { $match: { product: product._id } },
        { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]);
      if (stats.length > 0) {
        await Product.findByIdAndUpdate(product._id, {
          averageRating: parseFloat(stats[0].avg.toFixed(1)),
          reviewCount:   stats[0].count,
        });
      }
    }
    console.log(`   ✓ ${reviewData.length} đánh giá`);

    // ── Summary ──────────────────────────────────────────
    console.log("\n🎉 Seed database thành công!\n");
    console.log("━".repeat(40));
    console.log("📊 Tổng kết:");
    console.log(`   👤 Users:      ${1 + customers.length} (1 admin + ${customers.length} khách)`);
    console.log(`   📁 Categories: ${categoryDocs.length}`);
    console.log(`   👕 Products:   ${productDocs.length}`);
    console.log(`   📦 Orders:     ${orderDocs.length}`);
    console.log(`   ⭐ Reviews:    ${reviewData.length}`);
    console.log("━".repeat(40));
    console.log("\n🔑 Tài khoản đăng nhập:");
    console.log("   Admin:   admin@moji.vn    / 123456");
    console.log("   Khách:   user1@gmail.com  / 123456");
    console.log("━".repeat(40) + "\n");

  } catch (error) {
    console.error("❌ Seed thất bại:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();