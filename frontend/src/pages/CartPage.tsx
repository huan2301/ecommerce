import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Trash2, ShoppingBag, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { useAuthStore } from "@/stores/useAuthStore";
import Spinner from "@/components/ui/Spinner";

export default function CartPage() {
  const { items, total, loading, fetchCart, updateItem } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const shippingFee = total >= 500000 ? 0 : 30000;
  const finalTotal = total + shippingFee;

  useEffect(() => {
    if (user) fetchCart();
  }, [user]);

  if (!user) return (
    <div className="text-center py-32">
      <ShoppingBag size={48} className="mx-auto text-gray-200 mb-4" />
      <p className="text-gray-500 mb-4">Đăng nhập để xem giỏ hàng</p>
      <Link to="/signin" className="bg-black text-white px-6 py-2 rounded-full text-sm font-medium">Đăng nhập</Link>
    </div>
  );

  if (loading && items.length === 0) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  if (items.length === 0) return (
    <div className="text-center py-32">
      <ShoppingBag size={48} className="mx-auto text-gray-200 mb-4" />
      <p className="font-semibold text-gray-700 mb-2">Giỏ hàng trống</p>
      <p className="text-sm text-gray-400 mb-6">Hãy thêm sản phẩm vào giỏ hàng nhé!</p>
      <Link to="/products" className="bg-black text-white px-6 py-3 rounded-full text-sm font-medium">
        Mua sắm ngay
      </Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Giỏ hàng ({items.length})</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Items */}
        <div className="md:col-span-2 space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-4 p-4 border border-gray-100 rounded-2xl hover:border-gray-200 transition-colors">
              <Link to={`/products/${item.product.slug}`}>
                <img
                  src={item.product.images[0]?.url || "/placeholder.png"}
                  className="w-24 h-24 object-cover rounded-xl bg-gray-100"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.product.slug}`}>
                  <p className="font-medium text-sm line-clamp-2 hover:underline">{item.product.name}</p>
                </Link>
                <p className="text-xs text-gray-400 mt-0.5">{item.size} / {item.color}</p>
                <p className="font-semibold text-sm mt-1">{item.price.toLocaleString("vi-VN")}₫</p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <p className="font-bold text-sm">{(item.price * item.quantity).toLocaleString("vi-VN")}₫</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateItem(item.product._id, item.size, item.color, item.quantity - 1)}
                    className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center hover:border-black text-xs"
                  >
                    <Minus size={10} />
                  </button>
                  <span className="text-sm w-4 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateItem(item.product._id, item.size, item.color, item.quantity + 1)}
                    className="w-7 h-7 border border-gray-200 rounded-lg flex items-center justify-center hover:border-black text-xs"
                  >
                    <Plus size={10} />
                  </button>
                  <button
                    onClick={() => updateItem(item.product._id, item.size, item.color, 0)}
                    className="w-7 h-7 text-gray-300 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="md:col-span-1">
          <div className="bg-gray-50 rounded-2xl p-5 sticky top-24">
            <h2 className="font-bold mb-4">Tóm tắt đơn hàng</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính</span>
                <span>{total.toLocaleString("vi-VN")}₫</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển</span>
                <span className={shippingFee === 0 ? "text-green-500 font-medium" : ""}>
                  {shippingFee === 0 ? "Miễn phí" : `${shippingFee.toLocaleString("vi-VN")}₫`}
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-xs text-gray-400">
                  Mua thêm {(500000 - total).toLocaleString("vi-VN")}₫ để free ship
                </p>
              )}
              <div className="border-t pt-2 flex justify-between font-bold text-base">
                <span>Tổng cộng</span>
                <span>{finalTotal.toLocaleString("vi-VN")}₫</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/checkout")}
              className="mt-5 w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
            >
              Tiến hành đặt hàng
            </button>
            <Link to="/products" className="mt-2 block text-center text-sm text-gray-400 hover:text-black">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}