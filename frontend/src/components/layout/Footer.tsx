import { Link } from "react-router";
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Logo from "./Logo";

const STORES = [
  {
    city: "Hà Nội",
    address: "15 Hàng Bông, Hoàn Kiếm",
    hours: "9:00 – 22:00",
    phone: "024 3825 XXXX",
  },
  {
    city: "TP. Hồ Chí Minh",
    address: "230 Nguyễn Trãi, Q.1",
    hours: "9:00 – 22:00",
    phone: "028 3920 XXXX",
  },
  {
    city: "Đà Nẵng",
    address: "45 Trần Phú, Hải Châu",
    hours: "9:00 – 21:00",
    phone: "0236 382 XXXX",
  },
];

const PAYMENTS = [
  {
    id: "visa",
    label: "Visa",
    logo: (
      <svg viewBox="0 0 48 16" className="h-6" fill="none">
        <rect width="48" height="16" rx="3" fill="#1A1F71" />
        <text x="24" y="12" textAnchor="middle" fill="white" fontWeight="700" fontSize="10" fontFamily="Arial">VISA</text>
      </svg>
    ),
  },
  {
    id: "mastercard",
    label: "Mastercard",
    logo: (
      <svg viewBox="0 0 48 30" className="h-7">
        <circle cx="18" cy="15" r="12" fill="#EB001B" />
        <circle cx="30" cy="15" r="12" fill="#F79E1B" />
        <path d="M24 6.5a12 12 0 010 17A12 12 0 0124 6.5z" fill="#FF5F00" />
      </svg>
    ),
  },
  {
    id: "vnpay",
    label: "VNPay",
    logo: (
      <svg viewBox="0 0 48 20" className="h-6">
        <rect width="48" height="20" rx="3" fill="#005BFF" />
        <text x="24" y="14" textAnchor="middle" fill="white" fontWeight="800" fontSize="9" fontFamily="Arial">VNPay</text>
      </svg>
    ),
  },
  {
    id: "momo",
    label: "MoMo",
    logo: (
      <svg viewBox="0 0 48 20" className="h-6">
        <rect width="48" height="20" rx="3" fill="#A50064" />
        <text x="24" y="14" textAnchor="middle" fill="white" fontWeight="800" fontSize="9" fontFamily="Arial">MoMo</text>
      </svg>
    ),
  },
  {
    id: "zalopay",
    label: "ZaloPay",
    logo: (
      <svg viewBox="0 0 48 20" className="h-6">
        <rect width="48" height="20" rx="3" fill="#006AFF" />
        <text x="24" y="14" textAnchor="middle" fill="white" fontWeight="800" fontSize="9" fontFamily="Arial">ZaloPay</text>
      </svg>
    ),
  },
  {
    id: "cod",
    label: "COD",
    logo: (
      <svg viewBox="0 0 48 20" className="h-6">
        <rect width="48" height="20" rx="3" fill="#16a34a" />
        <text x="24" y="14" textAnchor="middle" fill="white" fontWeight="800" fontSize="8" fontFamily="Arial">COD</text>
      </svg>
    ),
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Đăng ký nhận tin thành công!");
    setEmail("");
  };

  return (
    <footer className="bg-gray-950 text-gray-300 mt-20">
      {/* Subscribe band */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-bold text-xl mb-1">Nhận ưu đãi độc quyền</h3>
              <p className="text-gray-400 text-sm">Đăng ký ngay để nhận voucher 50k cho đơn hàng đầu tiên</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email của bạn..."
                className="flex-1 md:w-72 bg-gray-800 border border-gray-700 rounded-full px-5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-white transition-colors"
              />
              <button
                type="submit"
                className="bg-white text-black px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-100 transition-colors shrink-0"
              >
                Đăng ký
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="lg:col-span-1">
          <div className="mb-4">
            <Logo size="md" />
          </div>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Thời trang trẻ trung, năng động dành cho giới trẻ Việt Nam.
            Chất lượng cao cấp, giá thành hợp lý.
          </p>
          <div className="flex gap-3">
            {[
              { icon: Facebook,  href: "#", label: "Facebook"  },
              { icon: Instagram, href: "#", label: "Instagram" },
              { icon: Youtube,   href: "#", label: "YouTube"   },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-9 h-9 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Mua sắm</h4>
          <ul className="space-y-3 text-sm">
            {[
              { label: "Tất cả sản phẩm",  to: "/products"               },
              { label: "Hàng mới về",       to: "/products?sort=-createdAt"},
              { label: "Bán chạy nhất",     to: "/products?sort=-sold"    },
              { label: "Khuyến mãi",        to: "/products?discount=true" },
              { label: "Trang phục Nam",    to: "/products?category=nam"  },
              { label: "Trang phục Nữ",     to: "/products?category=nu"   },
            ].map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 group"
                >
                  <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Hỗ trợ</h4>
          <ul className="space-y-3 text-sm">
            {[
              { label: "Về chúng tôi",      to: "/about"      },
              { label: "Chính sách đổi trả", to: "/policy"    },
              { label: "Hướng dẫn size",    to: "/size-guide" },
              { label: "Câu hỏi thường gặp", to: "/faq"       },
              { label: "Điều khoản sử dụng", to: "/terms"     },
              { label: "Chính sách bảo mật", to: "/privacy"   },
            ].map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 group"
                >
                  <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact + Stores */}
        <div>
          <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Liên hệ</h4>
          <ul className="space-y-3 text-sm mb-7">
            <li className="flex items-center gap-2.5 text-gray-400">
              <Phone size={14} className="shrink-0 text-gray-500" />
              <span>1800 XXXX (Miễn phí)</span>
            </li>
            <li className="flex items-center gap-2.5 text-gray-400">
              <Mail size={14} className="shrink-0 text-gray-500" />
              <span>support@moji.vn</span>
            </li>
            <li className="flex items-start gap-2.5 text-gray-400">
              <MapPin size={14} className="shrink-0 text-gray-500 mt-0.5" />
              <span>Thứ 2 – CN: 8:00 – 22:00</span>
            </li>
          </ul>

          {/* Store locations */}
          <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Hệ thống cửa hàng</h4>
          <div className="space-y-3">
            {STORES.map((store) => (
              <div key={store.city} className="text-xs text-gray-500 border-l-2 border-gray-700 pl-3">
                <p className="text-gray-200 font-semibold text-sm">{store.city}</p>
                <p>{store.address}</p>
                <p>⏰ {store.hours}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment methods */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-semibold">Chấp nhận thanh toán</p>
              <div className="flex items-center gap-3 flex-wrap">
                {PAYMENTS.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-lg px-2 py-1 flex items-center"
                    title={p.label}
                  >
                    {p.logo}
                  </div>
                ))}
                {/* QR badge */}
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                  <svg viewBox="0 0 16 16" className="w-4 h-4" fill="currentColor">
                    <rect x="0" y="0" width="7" height="7" rx="1" fillOpacity=".9"/>
                    <rect x="9" y="0" width="7" height="7" rx="1" fillOpacity=".9"/>
                    <rect x="0" y="9" width="7" height="7" rx="1" fillOpacity=".9"/>
                    <rect x="2" y="2" width="3" height="3" fill="black"/>
                    <rect x="11" y="2" width="3" height="3" fill="black"/>
                    <rect x="2" y="11" width="3" height="3" fill="black"/>
                    <rect x="9" y="9" width="2" height="2" fillOpacity=".9"/>
                    <rect x="12" y="9" width="4" height="2" fillOpacity=".9"/>
                    <rect x="9" y="12" width="4" height="4" fillOpacity=".9"/>
                  </svg>
                  <span className="text-xs text-gray-300 font-medium">Quét QR</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-600">
              <span>🔒 Bảo mật SSL 256-bit</span>
              <span>✓ Bộ Công Thương xác nhận</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
          <p>© 2025 MOJI Fashion. Bảo lưu mọi quyền.</p>
          <p>Made with ❤️ in Vietnam</p>
        </div>
      </div>
    </footer>
  );
}