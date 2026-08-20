import { useEffect, useState, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Shield, Truck, RotateCcw } from "lucide-react";
import { productService } from "@/services/productService";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types/product";

// ── Hero slides ──────────────────────────────────────────────
const SLIDES = [
  {
    id: 1,
    badge:    "Bộ sưu tập Hè 2025",
    title:    "Phong cách\nmọi khoảnh khắc",
    sub:      "Thời trang trẻ trung, năng động cho giới trẻ Việt Nam",
    cta:      "Khám phá ngay",
    href:     "/products",
    bg:       "from-rose-50 to-orange-50",
    accent:   "bg-rose-500",
    img:      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
  },
  {
    id: 2,
    badge:    "Bán chạy nhất",
    title:    "Streetwear\n& Casual",
    sub:      "Phong cách đường phố đậm chất cá nhân",
    cta:      "Xem bộ sưu tập",
    href:     "/products?sort=-sold",
    bg:       "from-violet-50 to-purple-50",
    accent:   "bg-violet-500",
    img:      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
  },
  {
    id: 3,
    badge:    "Mới về",
    title:    "Minimal &\nClean Look",
    sub:      "Tối giản là xu hướng, nổi bật là lựa chọn",
    cta:      "Mua ngay",
    href:     "/products?sort=-createdAt",
    bg:       "from-emerald-50 to-teal-50",
    accent:   "bg-emerald-500",
    img:      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80",
  },
];

// ── Category tiles ───────────────────────────────────────────
const CATEGORIES = [
  { label: "Áo",      emoji: "👕", href: "/products?category=ao",       bg: "bg-blue-100",   text: "text-blue-700"   },
  { label: "Quần",    emoji: "👖", href: "/products?category=quan",      bg: "bg-rose-100",   text: "text-rose-700"   },
  { label: "Váy",     emoji: "👗", href: "/products?category=vay",       bg: "bg-purple-100", text: "text-purple-700" },
  { label: "Phụ kiện",emoji: "🧣", href: "/products?category=phu-kien", bg: "bg-amber-100",  text: "text-amber-700"  },
  { label: "Giày dép",emoji: "👟", href: "/products?category=giay-dep", bg: "bg-green-100",  text: "text-green-700"  },
];

// ── Features ─────────────────────────────────────────────────
const FEATURES = [
  { icon: Truck,       label: "Free ship",      sub: "Đơn từ 500k"          },
  { icon: RotateCcw,   label: "Đổi trả 7 ngày", sub: "Miễn phí đổi trả"     },
  { icon: Shield,      label: "Chính hãng 100%", sub: "Cam kết chất lượng"   },
  { icon: Sparkles,    label: "Ưu đãi thành viên",sub: "Điểm tích lũy"       },
];

// ── Hero Slider ───────────────────────────────────────────────
function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setCurrent(idx);
    setTimeout(() => setAnimating(false), 500);
  };

  const prev = () => go((current - 1 + SLIDES.length) % SLIDES.length);
  const next = () => go((current + 1) % SLIDES.length);

  useEffect(() => {
    timer.current = setInterval(next, 5000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [current]);

  const slide = SLIDES[current];

  return (
    <section className="relative overflow-hidden">
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.bg} transition-all duration-700`} />

      {/* Decorative circles */}
      <div className="absolute top-[-80px] right-[-80px] w-80 h-80 rounded-full bg-white/30 blur-3xl" />
      <div className="absolute bottom-[-60px] left-[-60px] w-60 h-60 rounded-full bg-white/20 blur-2xl" />

      <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Text */}
          <div
            className={`transition-all duration-500 ${
              animating ? "opacity-0 translate-x-4" : "opacity-100 translate-x-0"
            }`}
          >
            <span className={`inline-flex items-center gap-1.5 ${slide.accent} text-white text-xs font-bold px-3 py-1.5 rounded-full mb-4`}>
              <Sparkles size={10} />
              {slide.badge}
            </span>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight text-gray-900 mb-4 whitespace-pre-line">
              {slide.title}
            </h1>
            <p className="text-gray-500 text-lg mb-8 max-w-md">{slide.sub}</p>
            <div className="flex gap-3 flex-wrap">
              <Link
                to={slide.href}
                className="inline-flex items-center gap-2 bg-black text-white px-7 py-3.5 rounded-full font-semibold hover:bg-gray-800 transition-all hover:gap-3"
              >
                {slide.cta} <ArrowRight size={16} />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-white/80 backdrop-blur text-gray-700 px-7 py-3.5 rounded-full font-semibold border border-gray-200 hover:bg-white transition-colors"
              >
                Tất cả sản phẩm
              </Link>
            </div>
          </div>

          {/* Image */}
          <div
            className={`relative transition-all duration-500 ${
              animating ? "opacity-0 scale-95" : "opacity-100 scale-100"
            }`}
          >
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] md:aspect-[3/4] shadow-2xl">
              <img
                src={slide.img}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              {/* Overlay badge */}
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur rounded-2xl px-4 py-2.5">
                <p className="text-xs text-gray-500">Bộ sưu tập</p>
                <p className="font-bold text-sm text-gray-900">{slide.badge}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mt-8">
          <div className="flex gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === current ? "w-8 h-2.5 bg-black" : "w-2.5 h-2.5 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-gray-200 bg-white/80 hover:bg-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-gray-200 bg-white/80 hover:bg-white flex items-center justify-center transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function HomePage() {
  const [newProducts, setNewProducts]   = useState<Product[]>([]);
  const [hotProducts, setHotProducts]   = useState<Product[]>([]);
  const [loadingNew, setLoadingNew]     = useState(true);
  const [loadingHot, setLoadingHot]     = useState(true);

  useEffect(() => {
    productService.getProducts({ limit: 8, sort: "-createdAt" })
      .then((d) => setNewProducts(d.products))
      .finally(() => setLoadingNew(false));
    productService.getProducts({ limit: 4, sort: "-sold" })
      .then((d) => setHotProducts(d.products))
      .finally(() => setLoadingHot(false));
  }, []);

  const ProductSkeleton = () => (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-gray-100 rounded-2xl mb-3" />
      <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-1/2" />
    </div>
  );

  return (
    <div className="bg-white">
      {/* ── Hero Slider ── */}
      <HeroSlider />

      {/* ── Feature badges ── */}
      <section className="border-y border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shrink-0">
                  <f.icon size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{f.label}</p>
                  <p className="text-xs text-gray-400">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-rose-500 text-sm font-semibold tracking-widest uppercase mb-1">Danh mục</p>
            <h2 className="text-3xl font-black text-gray-900">Mua sắm theo loại</h2>
          </div>
          <Link to="/products" className="text-sm text-gray-400 hover:text-black flex items-center gap-1 transition-colors">
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              to={cat.href}
              className={`${cat.bg} rounded-2xl p-5 text-center hover:scale-105 transition-transform group`}
            >
              <p className="text-3xl mb-2">{cat.emoji}</p>
              <p className={`${cat.text} font-bold text-sm`}>{cat.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Sản phẩm mới ── */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-violet-500 text-sm font-semibold tracking-widest uppercase mb-1">Mới nhất</p>
            <h2 className="text-3xl font-black text-gray-900">Vừa về hàng</h2>
          </div>
          <Link to="/products?sort=-createdAt" className="text-sm text-gray-400 hover:text-black flex items-center gap-1">
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loadingNew
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : newProducts.map((p) => <ProductCard key={p._id} product={p} />)
          }
        </div>
      </section>

      {/* ── Banner giữa ── */}
      <section className="my-16 mx-4 max-w-7xl md:mx-auto relative overflow-hidden rounded-3xl">
        {/* Background gradient neon */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600" />
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 50%)"
          }}
        />
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-white/10" />

        <div className="relative px-8 py-16 md:py-20 text-center text-white">
          <span className="inline-block bg-white/20 backdrop-blur text-white text-xs font-bold px-4 py-2 rounded-full mb-4 border border-white/30">
            🎉 Ưu đãi đặc biệt
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-3">
            Free ship đơn từ 500k
          </h2>
          <p className="text-white/70 text-lg mb-8">
            Áp dụng toàn quốc · Không giới hạn sản phẩm · Giao trong 24h
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              to="/products"
              className="bg-white text-purple-700 px-8 py-3.5 rounded-full font-bold hover:bg-purple-50 transition-colors"
            >
              Mua ngay
            </Link>
            <Link
              to="/products?sort=-sold"
              className="bg-white/20 text-white px-8 py-3.5 rounded-full font-bold border border-white/30 hover:bg-white/30 transition-colors backdrop-blur"
            >
              Bán chạy nhất
            </Link>
          </div>
        </div>
      </section>

      {/* ── Bán chạy ── */}
      <section className="max-w-7xl mx-auto px-4 py-8 mb-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-rose-500 text-sm font-semibold tracking-widest uppercase mb-1">Trending</p>
            <h2 className="text-3xl font-black text-gray-900">🔥 Bán chạy nhất</h2>
          </div>
          <Link to="/products?sort=-sold" className="text-sm text-gray-400 hover:text-black flex items-center gap-1">
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loadingHot
            ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
            : hotProducts.map((p) => <ProductCard key={p._id} product={p} />)
          }
        </div>
      </section>

      {/* ── Brand story ── */}
      <section className="max-w-7xl mx-auto px-4 py-16 mb-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="grid grid-cols-2 gap-3">
            <img
              src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400&q=80"
              className="rounded-2xl aspect-square object-cover"
              alt="MOJI store"
            />
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80"
              className="rounded-2xl aspect-[3/4] object-cover mt-8"
              alt="MOJI fashion"
            />
            <img
              src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&q=80"
              className="rounded-2xl aspect-[3/4] object-cover -mt-8"
              alt="MOJI style"
            />
            <img
              src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&q=80"
              className="rounded-2xl aspect-square object-cover"
              alt="MOJI team"
            />
          </div>
          <div>
            <p className="text-emerald-500 text-sm font-semibold tracking-widest uppercase mb-3">Về chúng tôi</p>
            <h2 className="text-4xl font-black text-gray-900 leading-tight mb-5">
              Thời trang sinh ra<br />từ niềm đam mê
            </h2>
            <p className="text-gray-500 text-lg leading-relaxed mb-5">
              MOJI được thành lập năm 2020 với tầm nhìn mang thời trang hiện đại,
              chất lượng cao đến gần hơn với giới trẻ Việt Nam. Chúng tôi tin rằng
              mỗi bộ trang phục là một ngôn ngữ riêng để bạn thể hiện bản thân.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { num: "50K+",  label: "Khách hàng" },
                { num: "500+",  label: "Sản phẩm"   },
                { num: "5 sao", label: "Đánh giá"   },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-2xl p-4 text-center">
                  <p className="text-2xl font-black text-gray-900">{s.num}</p>
                  <p className="text-sm text-gray-400">{s.label}</p>
                </div>
              ))}
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-black text-white px-7 py-3.5 rounded-full font-semibold hover:bg-gray-800 transition-colors"
            >
              Khám phá MOJI <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}