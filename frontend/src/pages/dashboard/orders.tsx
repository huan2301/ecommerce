import { useEffect, useState } from "react";
import { Link } from "react-router";
import { IconEye, IconCheck, IconX, IconSearch } from "@tabler/icons-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import api from "@/lib/axios";
import type { Order, OrderStatus } from "@/types/order";

const STATUS_CONFIG: Record<OrderStatus, { label: string; variant: any; color: string }> = {
  pending:   { label: "Chờ xác nhận", variant: "secondary",    color: "text-amber-600"  },
  confirmed: { label: "Đã xác nhận",  variant: "default",      color: "text-blue-600"   },
  shipping:  { label: "Đang giao",    variant: "outline",      color: "text-purple-600" },
  delivered: { label: "Đã nhận",      variant: "default",      color: "text-green-600"  },
  cancelled: { label: "Đã hủy",       variant: "destructive",  color: "text-rose-600"   },
};
const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed", confirmed: "shipping", shipping: "delivered",
};
const TABS = [
  { value: "all",       label: "Tất cả"       },
  { value: "pending",   label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận"  },
  { value: "shipping",  label: "Đang giao"    },
  { value: "delivered", label: "Đã nhận"      },
  { value: "cancelled", label: "Đã hủy"       },
];

export default function DashboardOrders() {
  const [orders, setOrders]       = useState<Order[]>([]);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState("all");
  const [search, setSearch]       = useState("");
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [updating, setUpdating]   = useState<string | null>(null);
  const [detail, setDetail]       = useState<Order | null>(null);
  const limit = 15;

  const fetch = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit };
      if (tab !== "all") params.status = tab;
      if (search)        params.search = search;
      const { data } = await api.get("/admin/orders", { params });
      setOrders(data.orders);
      setTotal(data.total);
    } catch { toast.error("Lỗi tải đơn hàng"); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, tab]);

  const updateStatus = async (id: string, status: OrderStatus) => {
    setUpdating(id);
    try {
      await api.patch(`/admin/orders/${id}/status`, { status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, orderStatus: status } : o));
      if (detail?._id === id) setDetail(d => d ? { ...d, orderStatus: status } : d);
      toast.success("Đã cập nhật trạng thái");
    } catch { toast.error("Không thể cập nhật"); }
    finally  { setUpdating(null); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Quản lý đơn hàng" />
        <div className="flex flex-col gap-4 p-4 lg:p-6">

          {/* Tabs */}
          <Tabs value={tab} onValueChange={v => { setTab(v); setPage(1); }}>
            <TabsList className="flex-wrap h-auto gap-1">
              {TABS.map(t => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
            </TabsList>
          </Tabs>

          {/* Search */}
          <div className="flex gap-2">
            <div className="relative max-w-sm flex-1">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Tên khách, mã đơn..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && fetch()}
                className="pl-9"
              />
            </div>
            <Button variant="outline" onClick={fetch}>Tìm</Button>
          </div>

          {/* Table */}
          <div className="rounded-xl border bg-card overflow-hidden">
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
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-16" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      Không có đơn hàng nào
                    </TableCell>
                  </TableRow>
                ) : orders.map(order => {
                  const st = STATUS_CONFIG[order.orderStatus];
                  const next = NEXT[order.orderStatus];
                  const isUpdating = updating === order._id;
                  return (
                    <TableRow key={order._id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{order._id.slice(-8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-sm">{order.shippingAddress.fullName}</p>
                        <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {order.items.slice(0, 2).map((item, i) => (
                            <img key={i} src={item.image || "/placeholder.png"}
                              className="w-8 h-8 rounded object-cover bg-muted" />
                          ))}
                          {order.items.length > 2 && (
                            <span className="text-xs text-muted-foreground self-center">+{order.items.length - 2}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-sm">
                        {order.total.toLocaleString("vi-VN")}₫
                      </TableCell>
                      <TableCell>
                        <Badge variant={order.paymentStatus === "paid" ? "default" : "secondary"} className="text-xs">
                          {order.paymentStatus === "paid" ? "Đã TT" : order.paymentStatus === "failed" ? "Thất bại" : "Chưa TT"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={st.variant} className="text-xs">{st.label}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7"
                            onClick={() => setDetail(order)}>
                            <IconEye className="size-3.5" />
                          </Button>
                          {next && (
                            <Button variant="ghost" size="icon"
                              className="h-7 w-7 text-green-600 hover:bg-green-50"
                              disabled={isUpdating}
                              onClick={() => updateStatus(order._id, next)}
                              title={`→ ${STATUS_CONFIG[next].label}`}>
                              <IconCheck className="size-3.5" />
                            </Button>
                          )}
                          {["pending", "confirmed"].includes(order.orderStatus) && (
                            <Button variant="ghost" size="icon"
                              className="h-7 w-7 text-rose-500 hover:bg-rose-50"
                              disabled={isUpdating}
                              onClick={() => updateStatus(order._id, "cancelled")}>
                              <IconX className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">Trang {page}/{totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Trước</Button>
                  <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Sau</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Detail Dialog */}
        <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Đơn #{detail?._id.slice(-8).toUpperCase()}</DialogTitle>
            </DialogHeader>
            {detail && (
              <div className="space-y-4 text-sm">
                {/* Status actions */}
                <div className="flex gap-2 flex-wrap">
                  {(["pending","confirmed","shipping","delivered","cancelled"] as OrderStatus[]).map(s => (
                    <Button key={s} size="sm"
                      variant={detail.orderStatus === s ? "default" : "outline"}
                      className="text-xs h-7"
                      disabled={updating === detail._id}
                      onClick={() => updateStatus(detail._id, s)}>
                      {STATUS_CONFIG[s].label}
                    </Button>
                  ))}
                </div>

                {/* Customer */}
                <div className="bg-muted/30 rounded-xl p-3 space-y-1">
                  <p className="font-semibold">Thông tin giao hàng</p>
                  <p>{detail.shippingAddress.fullName} — {detail.shippingAddress.phone}</p>
                  <p className="text-muted-foreground">
                    {detail.shippingAddress.address}, {detail.shippingAddress.ward},&nbsp;
                    {detail.shippingAddress.district}, {detail.shippingAddress.city}
                  </p>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  {detail.items.map((item, i) => (
                    <div key={i} className="flex gap-3 items-center">
                      <img src={item.image || "/placeholder.png"} className="w-12 h-12 rounded-lg object-cover bg-muted" />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-muted-foreground text-xs">{item.size} / {item.color} × {item.quantity}</p>
                      </div>
                      <p className="font-semibold">{(item.price * item.quantity).toLocaleString("vi-VN")}₫</p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="border-t pt-3 space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tạm tính</span><span>{detail.subtotal.toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Phí ship</span>
                    <span>{detail.shippingFee === 0 ? "Miễn phí" : `${detail.shippingFee.toLocaleString("vi-VN")}₫`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base">
                    <span>Tổng</span><span>{detail.total.toLocaleString("vi-VN")}₫</span>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </SidebarInset>
    </SidebarProvider>
  );
}