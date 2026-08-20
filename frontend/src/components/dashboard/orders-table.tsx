import { useEffect, useState } from "react";
import { Link } from "react-router";
import { IconEye, IconCheck, IconX, IconRefresh } from "@tabler/icons-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_CONFIG: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending:   { label: "Chờ xác nhận", variant: "secondary" },
  confirmed: { label: "Đã xác nhận",  variant: "default"   },
  shipping:  { label: "Đang giao",    variant: "outline"   },
  delivered: { label: "Đã nhận",      variant: "default"   },
  cancelled: { label: "Đã hủy",       variant: "destructive" },
};

const STATUS_OPTIONS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all",       label: "Tất cả"         },
  { value: "pending",   label: "Chờ xác nhận"   },
  { value: "confirmed", label: "Đã xác nhận"    },
  { value: "shipping",  label: "Đang giao"      },
  { value: "delivered", label: "Đã nhận"        },
  { value: "cancelled", label: "Đã hủy"         },
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:   "confirmed",
  confirmed: "shipping",
  shipping:  "delivered",
};

export function OrdersTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState<string | null>(null);
  const limit = 10;

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit };
      if (statusFilter !== "all") params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await api.get("/admin/orders", { params });
      setOrders(data.orders);
      setTotal(data.total);
    } catch {
      toast.error("Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setUpdating(orderId);
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => o._id === orderId ? { ...o, orderStatus: newStatus } : o)
      );
      toast.success("Đã cập nhật trạng thái đơn hàng");
    } catch {
      toast.error("Không thể cập nhật trạng thái");
    } finally {
      setUpdating(null);
    }
  };

  const handleCancel = async (orderId: string) => {
    if (!confirm("Xác nhận hủy đơn hàng này?")) return;
    await handleUpdateStatus(orderId, "cancelled");
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="px-4 lg:px-6">
      <div className="rounded-xl border bg-card">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b">
          <div>
            <h2 className="font-semibold">Đơn hàng gần đây</h2>
            <p className="text-sm text-muted-foreground">{total} đơn hàng</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <form onSubmit={handleSearch} className="flex gap-2 flex-1 sm:flex-none">
              <Input
                placeholder="Tìm theo tên, mã đơn..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-56"
              />
              <Button type="submit" variant="outline" size="icon">
                <IconRefresh className="size-4" />
              </Button>
            </form>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Mã đơn</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
                <TableHead>Thanh toán</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày đặt</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <div className="h-4 bg-muted animate-pulse rounded w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    Không có đơn hàng nào
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const st = STATUS_CONFIG[order.orderStatus];
                  const nextStatus = NEXT_STATUS[order.orderStatus];
                  const isUpdating = updating === order._id;
                  return (
                    <TableRow key={order._id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{order._id.slice(-8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{order.shippingAddress.fullName}</p>
                          <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {order.items.slice(0, 2).map((item, i) => (
                            <img
                              key={i}
                              src={item.image || "/placeholder.png"}
                              className="w-8 h-8 rounded object-cover bg-muted"
                            />
                          ))}
                          {order.items.length > 2 && (
                            <span className="text-xs text-muted-foreground">
                              +{order.items.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {order.total.toLocaleString("vi-VN")}₫
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={order.paymentStatus === "paid" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {order.paymentStatus === "paid" ? "Đã TT" :
                           order.paymentStatus === "failed" ? "Thất bại" : "Chưa TT"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={st.variant} className="text-xs">
                          {st.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          {/* Xem chi tiết */}
                          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                            <Link to={`/orders/${order._id}`} target="_blank">
                              <IconEye className="size-3.5" />
                            </Link>
                          </Button>

                          {/* Chuyển trạng thái tiếp theo */}
                          {nextStatus && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(order._id, nextStatus)}
                              title={`Chuyển sang: ${STATUS_CONFIG[nextStatus].label}`}
                            >
                              <IconCheck className="size-3.5" />
                            </Button>
                          )}

                          {/* Hủy đơn */}
                          {["pending", "confirmed"].includes(order.orderStatus) && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                              disabled={isUpdating}
                              onClick={() => handleCancel(order._id)}
                            >
                              <IconX className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-muted-foreground">
              Trang {page} / {totalPages} — {total} đơn
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Trước
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Sau
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}