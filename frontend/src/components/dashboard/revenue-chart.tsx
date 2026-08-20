import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/axios";

const chartConfig = {
  revenue: { label: "Doanh thu", color: "var(--primary)" },
  orders:  { label: "Đơn hàng", color: "var(--primary)" },
} satisfies ChartConfig;

// Mock data fallback nếu API chưa có
const mockData = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(2026, 4, i + 1).toISOString().split("T")[0],
  revenue: Math.floor(Math.random() * 20_000_000) + 5_000_000,
  orders: Math.floor(Math.random() * 50) + 10,
}));

export function RevenueChart() {
  const [data, setData] = useState(mockData);
  const [range, setRange] = useState("30d");

  useEffect(() => {
    api.get("/admin/revenue", { params: { range } })
      .then(({ data }) => setData(data))
      .catch(() => setData(mockData)); // fallback mock
  }, [range]);

  const formatVND = (value: number) =>
    value >= 1_000_000
      ? `${(value / 1_000_000).toFixed(1)}M`
      : `${(value / 1_000).toFixed(0)}k`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Doanh thu</CardTitle>
        <CardDescription>
          {range === "7d" ? "7 ngày qua" : range === "30d" ? "30 ngày qua" : "90 ngày qua"}
        </CardDescription>
        <CardAction>
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-36" size="sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 ngày qua</SelectItem>
              <SelectItem value="30d">30 ngày qua</SelectItem>
              <SelectItem value="90d">3 tháng qua</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="var(--color-revenue)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              tickFormatter={(v) => new Date(v).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={formatVND}
              width={50}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(v) => new Date(v).toLocaleDateString("vi-VN", { weekday: "short", day: "numeric", month: "long" })}
                  formatter={(value) => [`${Number(value).toLocaleString("vi-VN")}₫`, "Doanh thu"]}
                />
              }
            />
            <Area
              dataKey="revenue"
              type="natural"
              fill="url(#fillRevenue)"
              stroke="var(--color-revenue)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}