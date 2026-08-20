import { useEffect, useState } from "react";
import {
  IconTrendingDown,
  IconTrendingUp,
  IconPackage,
  IconShoppingCart,
  IconUsers,
  IconCurrencyDong,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import api from "@/lib/axios";

interface Stats {
  revenue: number;
  revenueChange: number;
  orders: number;
  ordersChange: number;
  users: number;
  usersChange: number;
  products: number;
}

export function SectionCards() {
  const [stats, setStats] = useState<Stats>({
    revenue: 0,
    revenueChange: 0,
    orders: 0,
    ordersChange: 0,
    users: 0,
    usersChange: 0,
    products: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/stats")
      .then(({ data }) => setStats(data))
      .catch(() => {}) // fallback to 0 nếu API chưa có
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: "Doanh thu tháng này",
      value: `${(stats.revenue / 1_000_000).toFixed(1)}M₫`,
      change: stats.revenueChange,
      icon: IconCurrencyDong,
      footer: "So với tháng trước",
    },
    {
      label: "Đơn hàng",
      value: stats.orders.toLocaleString("vi-VN"),
      change: stats.ordersChange,
      icon: IconShoppingCart,
      footer: "Tổng số đơn",
    },
    {
      label: "Khách hàng",
      value: stats.users.toLocaleString("vi-VN"),
      change: stats.usersChange,
      icon: IconUsers,
      footer: "Người dùng đã đăng ký",
    },
    {
      label: "Sản phẩm",
      value: stats.products.toLocaleString("vi-VN"),
      change: 0,
      icon: IconPackage,
      footer: "Đang kinh doanh",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cards.map((card) => {
        const isUp = card.change >= 0;
        const TrendIcon = isUp ? IconTrendingUp : IconTrendingDown;
        return (
          <Card key={card.label} className="@container/card">
            <CardHeader>
              <CardDescription className="flex items-center gap-1.5">
                <card.icon className="size-4 text-muted-foreground" />
                {card.label}
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {loading ? (
                  <div className="h-8 w-24 bg-muted animate-pulse rounded" />
                ) : (
                  card.value
                )}
              </CardTitle>
              {card.change !== 0 && (
                <CardAction>
                  <Badge variant="outline" className={isUp ? "text-green-600" : "text-rose-600"}>
                    <TrendIcon className="size-3" />
                    {isUp ? "+" : ""}{card.change}%
                  </Badge>
                </CardAction>
              )}
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="flex items-center gap-1 font-medium text-muted-foreground">
                <TrendIcon className="size-4" />
                {card.footer}
              </div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}