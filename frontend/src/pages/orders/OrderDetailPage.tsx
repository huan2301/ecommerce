import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { CheckCircle } from "lucide-react";
import { orderService } from "@/services/orderService";
import { toast } from "sonner";
import Spinner from "@/components/ui/Spinner";
import type { Order, OrderStatus } from "@/types/order";

const STEPS: OrderStatus[] = ["pending", "confirmed", "shipping", "delivered"];
const STEP_LABELS = ["Chờ xác nhận", "Đã xác nhận", "Đang giao hàng", "Đã nhận hàng"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const isSuccess = searchParams.get("success") === "1";

  useEffect(() => {
    if (!id) return;
    orderService.getOrderById(id).then(setOrder).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!order || !confirm("Bạn chắc chắn muốn hủy đơn này?")) return;
    setCancelling(true);
    try {
      await orderService.cancelOrder(order._id);
      setOrder((o) => o ? { ...o, orderStatus: "cancelled" } : o);
      toast.success("Đã hủy đơn hàng");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Không thể hủy đơn");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;
  if (!order) return <div className="text-center py-32 text-gray-400">Không tìm thấy đơn hàng</div>;

  const currentStep = STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === "cancelled";

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Success banner */}
      {isSuccess && (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5 mb-6 flex items-center gap-3">
          <CheckCircle className="text-green-500 shrink-0" size={24} />
          <div>
            <p className="font-semibold text-green-800">Đặt hàng thành công! 🎉</p>
            <p className="text-sm text-green-600">Chúng tôi sẽ xác nhận đơn hàng của bạn sớm nhất.</p>
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">Đơn #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-gray-400">{new Date(order.createdAt).toLocaleString("vi-VN")}</p>
        </div>
        {["pending", "confirmed"].includes(order.orderStatus) && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="text-sm text-rose-500 border border-rose-200 px-4 py-2 rounded-xl hover:bg-rose-50 transition-colors disabled:opacity-50"
          >
            {cancelling ? "Đang hủy..." : "Hủy đơn"}
          </button>
        )}
      </div>

      {/* Progress bar */}
      {!isCancelled && (
        <div className="mb-8">
          <div className="flex items-center">
            {STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= currentStep ? "bg-black text-white" : "bg-gray-100 text-gray-400"}`}>
                  {i < currentStep ? "✓" : i + 1}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 ${i < currentStep ? "bg-black" : "bg-gray-100"}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {STEP_LABELS.map((label, i) => (
              <p key={i} className={`text-xs ${i === currentStep ? "font-semibold text-black" : "text-gray-400"} ${i === 0 ? "text-left" : i === STEP_LABELS.length - 1 ? "text-right" : "text-center"} flex-1`}>
                {label}
              </p>
            ))}
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-500 text-center mb-6">
          Đơn hàng đã bị hủy
        </div>
      )}

      {/* Products */}
      <section className="border border-gray-100 rounded-2xl p-5 mb-4">
        <h2 className="font-semibold mb-4">Sản phẩm đã đặt</h2>
        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-3">
              <img src={item.image || "/placeholder.png"} className="w-16 h-16 object-cover rounded-xl bg-gray-100" />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-gray-400">{item.size} / {item.color} × {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold">{(item.price * item.quantity).toLocaleString("vi-VN")}₫</p>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Tạm tính</span><span>{order.subtotal.toLocaleString("vi-VN")}₫</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Phí ship</span>
            <span>{order.shippingFee === 0 ? "Miễn phí" : `${order.shippingFee.toLocaleString("vi-VN")}₫`}</span>
          </div>
          <div className="flex justify-between font-bold text-base">
            <span>Tổng</span><span>{order.total.toLocaleString("vi-VN")}₫</span>
          </div>
        </div>
      </section>

      {/* Shipping & Payment */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className="border border-gray-100 rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Địa chỉ giao hàng</h2>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="font-medium text-black">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.address}, {order.shippingAddress.ward}</p>
            <p>{order.shippingAddress.district}, {order.shippingAddress.city}</p>
          </div>
        </section>
        <section className="border border-gray-100 rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Thanh toán</h2>
          <div className="text-sm space-y-1">
            <p className="text-gray-600">
              Phương thức: <span className="font-medium text-black">
                {order.paymentMethod === "cod" ? "COD (Thanh toán khi nhận)" : "VNPay"}
              </span>
            </p>
            <p className="text-gray-600">
              Trạng thái: <span className={`font-medium ${order.paymentStatus === "paid" ? "text-green-600" : "text-amber-600"}`}>
                {order.paymentStatus === "paid" ? "Đã thanh toán" : order.paymentStatus === "failed" ? "Thất bại" : "Chưa thanh toán"}
              </span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}