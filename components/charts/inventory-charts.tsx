"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type CategoryChartItem = {
  name: string;
  products: number;
};

type StockChartItem = {
  name: string;
  value: number;
  color: string;
};

export function InventoryCharts({
  categoryChart,
  stockChart,
}: {
  categoryChart: CategoryChartItem[];
  stockChart: StockChartItem[];
}) {
  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
      <Card className="rounded-2xl border-border shadow-sm xl:col-span-3">
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground">
            Products by Category
          </CardTitle>
          <CardDescription>
            Number of active products in each category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full">
            {categoryChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChart}
                  margin={{ top: 10, right: 12, left: -15, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="products"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No category data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border shadow-sm xl:col-span-2">
        <CardHeader>
          <CardTitle className="text-base font-bold text-foreground">
            Stock Distribution
          </CardTitle>
          <CardDescription>
            Available, reserved and out-of-stock units/variants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full">
            {stockChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stockChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {stockChart.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No stock data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
