import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { orderService } from "@/services/orderService";
import Spinner from "@/components/ui/Spinner";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_LABELS: Record<OrderStatus, { label: string; color: string }> = {
  pending:   { label: "Chờ xác nhận", color: "bg-amber-100 text-amber-700" },
  confirmed: { label: "Đã xác nhận",  color: "bg-blue-100 text-blue-700"  },
  shipping:  { label: "Đang giao",    color: "bg-purple-100 text-purple-700" },
  delivered: { label: "Đã nhận",      color: "bg-green-100 text-green-700" },
  cancelled: { label: "Đã hủy",       color: "bg-gray-100 text-gray-500"  },
};

const TABS: { label: string; value: string }[] = [
  { label: "Tất cả", value: "" },
  { label: "Chờ xác nhận", value: "pending" },
  { label: "Đang giao", value: "shipping" },
  { label: "Đã nhận", value: "delivered" },
  { label: "Đã hủy", value: "cancelled" },
];

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const status = searchParams.get("status") || "";

  useEffect(() => {
    setLoading(true);
    orderService.getMyOrders({ status: status || undefined })
      .then((d) => setOrders(d.orders))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Đơn hàng của tôi</h1>

      {/* Tabs */}
      <div className="flex gap-1 border-b mb-6 overflow-x-auto pb-0">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSearchParams(tab.value ? { status: tab.value } : {})}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px ${status === tab.value ? "border-black text-black" : "border-transparent text-gray-400 hover:text-black"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="mb-4">Chưa có đơn hàng nào</p>
          <Link to="/products" className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-medium">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = STATUS_LABELS[order.orderStatus];
            return (
              <Link key={order._id} to={`/orders/${order._id}`}
                className="block border border-gray-100 rounded-2xl p-5 hover:border-gray-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-xs text-gray-400">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                  <span className={`${st.color} text-xs font-medium px-3 py-1 rounded-full`}>{st.label}</span>
                </div>

                <div className="flex gap-3 mb-3">
                  {order.items.slice(0, 3).map((item, i) => (
                    <img key={i} src={item.image || "/placeholder.png"} className="w-14 h-14 object-cover rounded-lg bg-gray-100" />
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center text-sm text-gray-400">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500">{order.items.length} sản phẩm</p>
                  <p className="font-bold">{order.total.toLocaleString("vi-VN")}₫</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}