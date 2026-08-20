import { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import api from "@/lib/axios";

const COLORS = ["#000", "#888", "#bbb", "#ddd", "#f43f5e"];

export default function DashboardAnalytics() {
  const [range, setRange]           = useState("30d");
  const [revenue, setRevenue]       = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [orderStats, setOrderStats] = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get("/admin/revenue",      { params: { range } }),
      api.get("/admin/top-products", { params: { range } }),
      api.get("/admin/order-stats",  { params: { range } }),
    ]).then(([rev, top, ord]) => {
      setRevenue(rev.data);
      setTopProducts(top.data);
      setOrderStats(ord.data);
    }).catch(() => {
      // Mock fallback
      setRevenue(Array.from({ length: 30 }, (_, i) => ({
        date: new Date(2026, 4, i + 1).toISOString().split("T")[0],
        revenue: Math.floor(Math.random() * 15_000_000) + 3_000_000,
        orders: Math.floor(Math.random() * 40) + 5,
      })));
      setTopProducts([
        { name: "Áo thun basic", sold: 124 },
        { name: "Quần jean slim", sold: 98  },
        { name: "Áo hoodie", sold: 76       },
        { name: "Váy midi", sold: 65        },
        { name: "Áo sơ mi trắng", sold: 54 },
      ]);
      setOrderStats([
        { name: "Đã nhận",      value: 245 },
        { name: "Đang giao",    value: 89  },
        { name: "Đã xác nhận", value: 43  },
        { name: "Chờ xác nhận", value: 31 },
        { name: "Đã hủy",       value: 22 },
      ]);
    }).finally(() => setLoading(false));
  }, [range]);

  const fmtVND = (v: number) => `${(v / 1_000_000).toFixed(1)}M`;
  const fmtDate = (v: string) => new Date(v).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

  const totalRevenue = revenue.reduce((s, d) => s + d.revenue, 0);
  const totalOrders  = revenue.reduce((s, d) => s + d.orders, 0);

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Thống kê & Phân tích" />
        <div className="flex flex-col gap-6 p-4 lg:p-6">

          {/* Range selector */}
          <div className="flex justify-end">
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 ngày qua</SelectItem>
                <SelectItem value="30d">30 ngày qua</SelectItem>
                <SelectItem value="90d">3 tháng qua</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <p className="text-sm text-muted-foreground">Tổng doanh thu</p>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{fmtVND(totalRevenue)}₫</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <p className="text-sm text-muted-foreground">Tổng đơn hàng</p>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{totalOrders.toLocaleString("vi-VN")}</p>
              </CardContent>
            </Card>
          </div>

          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Doanh thu theo ngày</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenue}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#000" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#000" stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickFormatter={fmtDate} tickLine={false} axisLine={false}
                    tick={{ fontSize: 11 }} minTickGap={20} />
                  <YAxis tickFormatter={fmtVND} tickLine={false} axisLine={false} width={48} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(v: number) => [`${v.toLocaleString("vi-VN")}₫`, "Doanh thu"]}
                    labelFormatter={fmtDate}
                    contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                  />
                  <Area dataKey="revenue" stroke="#000" strokeWidth={2} fill="url(#grad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Top Products */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top sản phẩm bán chạy</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={120}
                      tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(v: number) => [v, "Đã bán"]}
                      contentStyle={{ borderRadius: 8 }}
                    />
                    <Bar dataKey="sold" fill="#000" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Order Status Pie */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tỷ lệ trạng thái đơn hàng</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={orderStats}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {orderStats.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number, name) => [v, name]}
                      contentStyle={{ borderRadius: 8 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Orders per day */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Số đơn hàng theo ngày</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={revenue}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={fmtDate} tickLine={false}
                    axisLine={false} tick={{ fontSize: 11 }} minTickGap={20} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={32} />
                  <Tooltip
                    labelFormatter={fmtDate}
                    formatter={(v: number) => [v, "Đơn hàng"]}
                    contentStyle={{ borderRadius: 8 }}
                  />
                  <Bar dataKey="orders" fill="#888" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}