import { Link, useNavigate } from "react-router";
import { ShoppingCart, User, Menu, X, Search, LayoutDashboard, Package, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCartStore } from "@/stores/useCartStore";
import Logo from "./Logo";

export default function Header() {
  const { user, signOut } = useAuthStore();
  const { items } = useCartStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
      setSearch("");
      setMenuOpen(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

        <Link to="/"><Logo size="sm" /></Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link to="/products"                  className="hover:text-black transition-colors">Sản phẩm</Link>
          <Link to="/products?sort=-createdAt"  className="hover:text-black transition-colors">Mới nhất</Link>
          <Link to="/products?sort=-sold"       className="hover:text-black transition-colors">Bán chạy</Link>
          <Link to="/about"                     className="hover:text-black transition-colors">Về MOJI</Link>
        </nav>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xs relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm sản phẩm..."
            className="w-full border border-gray-200 rounded-full px-4 py-1.5 text-sm focus:outline-none focus:border-black pr-9 transition-colors bg-gray-50 focus:bg-white"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
            <Search size={14} />
          </button>
        </form>

        <div className="flex items-center gap-1">
          <Link to="/cart" className="relative p-2 hover:bg-gray-50 rounded-full transition-colors">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative group ml-1">
              <button className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-50 transition-colors">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.displayName} className="w-8 h-8 rounded-full object-cover ring-2 ring-gray-100" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 text-white flex items-center justify-center text-xs font-bold">
                    {user.displayName?.[0]?.toUpperCase() ?? "U"}
                  </div>
                )}
              </button>
              <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                <div className="px-4 py-2.5 border-b border-gray-50">
                  <p className="font-semibold text-sm truncate">{user.displayName}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
                <div className="py-1">
                  <Link to="/profile"  className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50"><User size={14} className="text-gray-400" />Tài khoản của tôi</Link>
                  <Link to="/orders"   className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50"><Package size={14} className="text-gray-400" />Đơn hàng của tôi</Link>
                  {user.admin && (
                    <Link to="/dashboard" className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50"><LayoutDashboard size={14} className="text-gray-400" />Quản trị viên</Link>
                  )}
                </div>
                <div className="border-t border-gray-50 py-1">
                  <button onClick={handleSignOut} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-500 hover:bg-rose-50">
                    <LogOut size={14} />Đăng xuất
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-1">
              <Link to="/signin" className="text-sm font-medium px-4 py-1.5 rounded-full border border-gray-200 hover:border-black transition-colors">Đăng nhập</Link>
              <Link to="/signup" className="hidden sm:block text-sm font-medium px-4 py-1.5 rounded-full bg-black text-white hover:bg-gray-800 transition-colors">Đăng ký</Link>
            </div>
          )}

          <button className="md:hidden p-2 ml-1" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t px-4 py-4 space-y-3 bg-white">
          <form onSubmit={handleSearch} className="flex border border-gray-200 rounded-xl overflow-hidden">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm kiếm..." className="flex-1 px-3 py-2 text-sm outline-none" />
            <button type="submit" className="px-3 bg-black text-white"><Search size={14} /></button>
          </form>
          <nav className="space-y-0.5">
            {[
              { label: "Sản phẩm",    to: "/products"                 },
              { label: "Mới nhất",    to: "/products?sort=-createdAt" },
              { label: "Bán chạy",    to: "/products?sort=-sold"      },
              { label: "Về MOJI",     to: "/about"                    },
            ].map((item) => (
              <Link key={item.label} to={item.to} onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm text-gray-600 hover:text-black">
                {item.label}
              </Link>
            ))}
          </nav>
          {!user && (
            <div className="flex gap-2 pt-2 border-t">
              <Link to="/signin" onClick={() => setMenuOpen(false)} className="flex-1 text-center py-2 text-sm border rounded-xl hover:border-black">Đăng nhập</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="flex-1 text-center py-2 text-sm bg-black text-white rounded-xl">Đăng ký</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}