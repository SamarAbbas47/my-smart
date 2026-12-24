"use client";

import {
  Cell,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClipboardList } from "lucide-react";

const lineChartConfig = {
  orders: {
    label: "Orders",
    color: "#2563eb",
  },
} satisfies ChartConfig;

const pieChartConfig = {
  pending: {
    label: "Pending",
    color: "#f59e0b",
  },
  confirmed: {
    label: "Confirmed",
    color: "#3b82f6",
  },
  completed: {
    label: "Completed",
    color: "#10b981",
  },
  cancelled: {
    label: "Cancelled",
    color: "#ef4444",
  },
} satisfies ChartConfig;

type LineChartItem = {
  date: string;
  orders: number;
};

type PieChartItem = {
  status: string;
  count: number;
  fill: string;
};

export function OrdersDashboardCharts({
  ready,
  lineChartData,
  pieChartData,
}: {
  ready: boolean;
  lineChartData: LineChartItem[];
  pieChartData: PieChartItem[];
}) {
  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
      <Card className="rounded-2xl border-border shadow-sm xl:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-foreground">
            Order Activity
          </CardTitle>
          <CardDescription>Orders received over the last 7 days</CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          {ready ? (
            <ChartContainer
              config={lineChartConfig}
              className="h-65 w-full"
            >
              <LineChart
                accessibilityLayer
                data={lineChartData}
                margin={{ left: 4, right: 12, top: 12, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  fontSize={12}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                  fontSize={12}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Line
                  dataKey="orders"
                  type="monotone"
                  stroke="var(--color-orders)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "var(--color-orders)" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ChartContainer>
          ) : (
            <div className="h-65 w-full animate-pulse rounded-xl bg-muted" />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border shadow-sm xl:col-span-2">
        <CardHeader className="pb-1">
          <CardTitle className="text-base font-bold text-foreground">
            Order Status Distribution
          </CardTitle>
          <CardDescription>
            Breakdown of currently loaded orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ready && pieChartData.length > 0 ? (
            <ChartContainer
              config={pieChartConfig}
              className="mx-auto h-65 w-full"
            >
              <PieChart>
                <ChartTooltip
                  content={<ChartTooltipContent nameKey="status" />}
                />
                <Pie
                  data={pieChartData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                  strokeWidth={3}
                >
                  {pieChartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey="status" />}
                  verticalAlign="bottom"
                />
              </PieChart>
            </ChartContainer>
          ) : (
            <div className="flex h-65 flex-col items-center justify-center text-center">
              <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">
                No order data available
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Status distribution will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
