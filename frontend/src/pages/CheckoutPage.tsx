import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router";
import { QrCode, X } from "lucide-react";
import { orderService } from "@/services/orderService";
import { cartService } from "@/services/cartService";
import { useCartStore } from "@/stores/useCartStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "sonner";
import type { ShippingAddress, PaymentMethod } from "@/types/order";

const CITIES = ["Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Khác"];

const PAYMENT_METHODS = [
  { value: "cod",     label: "Tiền mặt khi nhận hàng (COD)", icon: "💵", desc: "Thanh toán khi nhận hàng" },
  { value: "vnpay",   label: "VNPay",                         icon: "💳", desc: "Thẻ nội địa, ví VNPay"   },
  { value: "momo",    label: "Ví MoMo",                       icon: "💜", desc: "Quét QR hoặc ví MoMo"    },
  { value: "banking", label: "Chuyển khoản ngân hàng",        icon: "🏦", desc: "Chuyển khoản / Quét QR"  },
];

const emptyAddress: ShippingAddress = {
  fullName: "", phone: "", address: "", ward: "", district: "", city: "",
};

// QR Code Dialog
function QRDialog({
  open, onClose, total, method
}: {
  open: boolean; onClose: () => void; total: number; method: string;
}) {
  if (!open) return null;

  const bankInfo = {
    bank:    "Vietcombank",
    account: "1234 5678 9012",
    name:    "MOJI FASHION CO., LTD",
    amount:  total,
    content: `THANHTOAN ${Date.now()}`,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">
            {method === "momo" ? "Quét QR MoMo" : "Chuyển khoản ngân hàng"}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X size={18} />
          </button>
        </div>

        {/* QR Code placeholder */}
        <div className="bg-gray-50 rounded-2xl p-6 text-center mb-5">
          <div className="w-48 h-48 mx-auto bg-white border-2 border-gray-200 rounded-xl flex items-center justify-center mb-3">
            {/* Simulated QR grid */}
            <svg viewBox="0 0 100 100" className="w-36 h-36">
              {/* Corner squares */}
              <rect x="5" y="5" width="25" height="25" rx="3" fill="#111" />
              <rect x="8" y="8" width="19" height="19" rx="2" fill="white" />
              <rect x="11" y="11" width="13" height="13" rx="1" fill="#111" />
              <rect x="70" y="5" width="25" height="25" rx="3" fill="#111" />
              <rect x="73" y="8" width="19" height="19" rx="2" fill="white" />
              <rect x="76" y="11" width="13" height="13" rx="1" fill="#111" />
              <rect x="5" y="70" width="25" height="25" rx="3" fill="#111" />
              <rect x="8" y="73" width="19" height="19" rx="2" fill="white" />
              <rect x="11" y="76" width="13" height="13" rx="1" fill="#111" />
              {/* Data pattern */}
              {[35,40,45,50,55,60].map(x => [35,40,50,60,70,80].map(y =>
                Math.random() > 0.5 ? <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" fill="#111" /> : null
              ))}
              {/* Logo center */}
              <rect x="42" y="42" width="16" height="16" rx="3" fill="white" />
              <rect x="44" y="44" width="12" height="12" rx="2" fill="#111" />
              <text x="50" y="53" textAnchor="middle" fill="white" fontSize="7" fontWeight="900">M</text>
            </svg>
          </div>
          <p className="text-xs text-gray-500">Quét QR bằng app ngân hàng</p>
        </div>

        {/* Bank info */}
        <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-sm mb-5">
          <div className="flex justify-between">
            <span className="text-gray-500">Ngân hàng</span>
            <span className="font-semibold">{bankInfo.bank}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Số tài khoản</span>
            <span className="font-mono font-semibold">{bankInfo.account}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Chủ tài khoản</span>
            <span className="font-semibold text-xs text-right max-w-32">{bankInfo.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Số tiền</span>
            <span className="font-bold text-rose-600">{bankInfo.amount.toLocaleString("vi-VN")}₫</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Nội dung CK</span>
            <span className="font-mono text-xs font-semibold">{bankInfo.content}</span>
          </div>
        </div>

        <p className="text-xs text-center text-gray-400 mb-4">
          ⚠️ Đơn hàng sẽ được xác nhận sau khi chúng tôi nhận được thanh toán
        </p>
        <button
          onClick={onClose}
          className="w-full bg-black text-white py-3 rounded-xl font-semibold text-sm"
        >
          Đã chuyển khoản
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { items, total, clearCartLocal } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState<ShippingAddress>(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState<string>("cod");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const shippingFee = total >= 500000 ? 0 : 30000;
  const finalTotal  = total + shippingFee;

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, fullName: user.displayName, phone: user.phone || "" }));
  }, [user]);

  if (!user) return <Navigate to="/signin" />;
  if (items.length === 0) return <Navigate to="/cart" />;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const required = ["fullName", "phone", "address", "ward", "district", "city"] as const;
    for (const field of required) {
      if (!form[field].trim()) {
        toast.error(`Vui lòng điền ${field === "fullName" ? "họ tên" : field}`);
        return false;
      }
    }
    if (!/^(0|\+84)[0-9]{8,10}$/.test(form.phone)) {
      toast.error("Số điện thoại không hợp lệ");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    // QR payment — show QR first
    if (paymentMethod === "banking" || paymentMethod === "momo") {
      setShowQR(true);
      return;
    }

    await placeOrder();
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { orderId } = await orderService.createOrder({
        shippingAddress: form,
        paymentMethod: (paymentMethod === "banking" || paymentMethod === "momo") ? "vnpay" : paymentMethod as PaymentMethod,
        note,
      });
      clearCartLocal();
      await cartService.clearCart();
      navigate(`/orders/${orderId}?success=1`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Đặt hàng thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <QRDialog
        open={showQR}
        onClose={() => { setShowQR(false); placeOrder(); }}
        total={finalTotal}
        method={paymentMethod}
      />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8 text-sm">
          <span className="text-gray-400">Giỏ hàng</span>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-black">Thanh toán</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-400">Xác nhận</span>
        </div>

        <h1 className="text-2xl font-bold mb-8">Thanh toán</h1>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Form */}
          <div className="md:col-span-3 space-y-7">
            {/* Shipping address */}
            <section className="bg-gray-50 rounded-2xl p-6">
              <h2 className="font-bold mb-5 flex items-center gap-2">
                <span className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                Địa chỉ giao hàng
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: "fullName", label: "Họ và tên",        span: "col-span-2" },
                  { name: "phone",    label: "Số điện thoại",     span: ""           },
                  { name: "address",  label: "Số nhà, tên đường", span: "col-span-2" },
                  { name: "ward",     label: "Phường / Xã",       span: ""           },
                  { name: "district", label: "Quận / Huyện",      span: ""           },
                ].map((f) => (
                  <div key={f.name} className={f.span}>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">{f.label}</label>
                    <input
                      name={f.name}
                      value={(form as any)[f.name]}
                      onChange={handleChange}
                      className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-black bg-white transition-colors"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Tỉnh / Thành phố</label>
                  <select
                    name="city" value={form.city} onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-black bg-white"
                  >
                    <option value="">Chọn tỉnh thành</option>
                    {CITIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="bg-gray-50 rounded-2xl p-6">
              <h2 className="font-bold mb-5 flex items-center gap-2">
                <span className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                Phương thức thanh toán
              </h2>
              <div className="space-y-2.5">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.value}
                    className={`flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                      paymentMethod === m.value
                        ? "border-black bg-white shadow-sm"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio" name="payment" value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={() => setPaymentMethod(m.value)}
                      className="accent-black"
                    />
                    <span className="text-2xl">{m.icon}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{m.label}</p>
                      <p className="text-xs text-gray-400">{m.desc}</p>
                    </div>
                    {(m.value === "banking" || m.value === "momo") && (
                      <div className="flex items-center gap-1 text-xs text-violet-600 font-medium bg-violet-50 px-2 py-1 rounded-full">
                        <QrCode size={12} />
                        QR Code
                      </div>
                    )}
                  </label>
                ))}
              </div>
            </section>

            {/* Note */}
            <section className="bg-gray-50 rounded-2xl p-6">
              <h2 className="font-bold mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-black text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                Ghi chú đơn hàng
              </h2>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú cho người giao hàng (không bắt buộc)..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-black resize-none bg-white"
              />
            </section>
          </div>

          {/* Summary */}
          <div className="md:col-span-2">
            <div className="bg-gray-50 rounded-2xl p-5 sticky top-24">
              <h2 className="font-bold mb-4">Đơn hàng ({items.length} sản phẩm)</h2>

              <div className="space-y-3 max-h-56 overflow-y-auto mb-4">
                {items.map((item: any, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="relative shrink-0">
                      <img src={item.product.images[0]?.url} className="w-14 h-14 object-cover rounded-xl bg-gray-200" />
                      <span className="absolute -top-1.5 -right-1.5 bg-gray-900 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium line-clamp-2">{item.product.name}</p>
                      <p className="text-xs text-gray-400">{item.size} / {item.color}</p>
                      <p className="text-xs font-bold mt-0.5">{(item.price * item.quantity).toLocaleString("vi-VN")}₫</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Tạm tính</span>
                  <span>{total.toLocaleString("vi-VN")}₫</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Phí vận chuyển</span>
                  <span className={shippingFee === 0 ? "text-emerald-600 font-semibold" : ""}>
                    {shippingFee === 0 ? "Miễn phí" : `${shippingFee.toLocaleString("vi-VN")}₫`}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-xs text-gray-400 bg-amber-50 rounded-lg px-3 py-2 border border-amber-100">
                    Mua thêm <span className="font-semibold text-amber-600">{(500000 - total).toLocaleString("vi-VN")}₫</span> để free ship
                  </p>
                )}
                <div className="flex justify-between font-bold text-base border-t pt-3">
                  <span>Tổng cộng</span>
                  <span className="text-rose-600">{finalTotal.toLocaleString("vi-VN")}₫</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="mt-5 w-full bg-black text-white py-4 rounded-2xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Đang xử lý...</>
                ) : (
                  paymentMethod === "banking" || paymentMethod === "momo"
                    ? <><QrCode size={16} /> Xem QR thanh toán</>
                    : "Xác nhận đặt hàng"
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Thanh toán bảo mật SSL 256-bit
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}