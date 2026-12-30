"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  CreditCard,
  ShieldCheck,
  PlusCircle,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarClock,
  Calculator,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, formatPkr, unauthorizedHint } from "@/lib/api-client";
import {
  clampPage,
  getAdjacentPage,
  getPaginationItems,
} from "@/lib/pagination";

interface StoreOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  channel: string;
  payment_method: string;
  status: string;
  total_amount: string;
  created_at: string | null;
  order_items: {
    id: string;
    variant_id: string;
    quantity: number;
    unit_price: string;
    line_total: string;
  }[];
}

interface InstallmentPlan {
  id: string;
  customer_name: string;
  total_payable: string;
  down_payment: string;
  monthly_installment: string;
  tenure_months: number;
  installments_paid: number;
  next_due_date: string | null;
  status: string;
}

interface StoreResponse {
  policies: {
    id: string;
    key: string;
    title_en: string;
    title_ur: string | null;
    updated_at: string | null;
  }[];
  orders: StoreOrder[];
  installment_plans: InstallmentPlan[];
}

const ORDERS_PAGE_SIZE = 6;
const PLANS_PAGE_SIZE = 6;

function OrderStatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();

  if (s === "delivered" || s === "completed" || s === "paid") {
    return (
      <Badge className="gap-1 bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/15 dark:text-emerald-400">
        <CheckCircle2 className="h-3 w-3" />
        <span className="capitalize">{status}</span>
      </Badge>
    );
  }

  if (s === "cancelled" || s === "failed" || s === "defaulted") {
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="h-3 w-3" />
        <span className="capitalize">{status}</span>
      </Badge>
    );
  }

  if (
    s === "confirmed" ||
    s === "processing" ||
    s === "shipped" ||
    s === "active"
  ) {
    return (
      <Badge className="gap-1 bg-primary/15 text-primary hover:bg-primary/15 dark:text-primary">
        <Clock className="h-3 w-3" />
        <span className="capitalize">{status}</span>
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className="capitalize">
      {status || "pending"}
    </Badge>
  );
}

// --- Responsive Line Chart for Order Amounts ---

function OrdersLineChart({ orders }: { orders: StoreOrder[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const series = useMemo(() => {
    const valid = orders.filter(
      (o) => (o.status || "").toLowerCase() !== "cancelled"
    );
    const source = valid.length > 0 ? valid : orders;

    const sorted = [...source].sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return ta - tb;
    });

    return sorted.slice(-12).map((o, idx) => {
      const amount = parseFloat(o.total_amount) || 0;
      const dateLabel = o.created_at
        ? new Date(o.created_at).toLocaleDateString("en-PK", {
            month: "short",
            day: "numeric",
          })
        : `#${idx + 1}`;
      return {
        id: o.id,
        orderNumber: o.order_number,
        customerName: o.customer_name,
        amount,
        label: dateLabel,
      };
    });
  }, [orders]);

  if (series.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        No order trend data to plot yet.
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padLeft = 56;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(1000, ...series.map((d) => d.amount));

  const points = series.map((d, i) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (series.length - 1)) * plotW;
    const y = padTop + plotH - (d.amount / maxVal) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(
          1
        )} Z`
      : "";

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex] ? points[hoveredIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          Last {points.length} orders trend (PKR)
        </span>
        {activePoint ? (
          <span className="font-medium text-foreground">
            {activePoint.orderNumber} ({activePoint.customerName}):{" "}
            <strong className="text-primary">
              {formatPkr(activePoint.amount)}
            </strong>
          </span>
        ) : (
          <span className="text-muted-foreground">
            Hover or tap points for details
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden rounded-xl border bg-muted/20 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full select-none overflow-visible"
          role="img"
          aria-label="Line chart of order totals in PKR"
        >
          {/* Horizontal grid lines & Y labels */}
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH - ratio * plotH;
            const labelVal = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                  strokeDasharray="4 4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-muted-foreground text-[10px]"
                >
                  {labelVal >= 1000
                    ? `${Math.round(labelVal / 1000)}k`
                    : labelVal}
                </text>
              </g>
            );
          })}

          {/* Shaded area under line */}
          {areaPath && (
            <path
              d={areaPath}
              className="fill-primary/10 transition-all duration-300"
            />
          )}

          {/* Main trend line */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              strokeWidth={2.5}
              className="stroke-primary transition-all duration-300"
            />
          )}

          {/* Data points & X labels */}
          {points.map((p, i) => {
            const isHovered = hoveredIndex === i;
            return (
              <g
                key={p.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(isHovered ? null : i)}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 4}
                  className="fill-primary stroke-background transition-all"
                  strokeWidth={2}
                />
                <text
                  x={p.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// --- Status & Installment Bar Graphs ---

function OrdersGraphsCard({
  orders,
  plans,
}: {
  orders: StoreOrder[];
  plans: InstallmentPlan[];
}) {
  const statusBars = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    for (const o of orders) {
      const key = (o.status || "pending").toLowerCase();
      if (!map[key]) map[key] = { count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += parseFloat(o.total_amount) || 0;
    }
    const entries = Object.entries(map).sort((a, b) => b[1].total - a[1].total);
    const maxTotal = Math.max(1, ...entries.map(([, v]) => v.total));
    return entries.map(([status, v]) => ({
      status,
      count: v.count,
      total: v.total,
      pct: Math.max(6, Math.round((v.total / maxTotal) * 100)),
    }));
  }, [orders]);

  const installmentSummary = useMemo(() => {
    const totalPayable = plans.reduce(
      (sum, p) => sum + (parseFloat(p.total_payable) || 0),
      0
    );
    const totalMonthly = plans.reduce(
      (sum, p) => sum + (parseFloat(p.monthly_installment) || 0),
      0
    );
    const totalMonths = plans.reduce(
      (sum, p) => sum + Math.max(0, Number(p.tenure_months || 0)),
      0
    );
    const paidMonths = plans.reduce(
      (sum, p) => sum + Math.max(0, Number(p.installments_paid || 0)),
      0
    );
    const completionPct =
      totalMonths > 0 ? Math.min(100, Math.round((paidMonths / totalMonths) * 100)) : 0;

    return {
      totalPayable,
      totalMonthly,
      totalMonths,
      paidMonths,
      completionPct,
    };
  }, [plans]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Line Chart Card */}
      <Card className="rounded-2xl shadow-2xs lg:col-span-7">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Order Value Line Chart
            </CardTitle>
          </div>
          <CardDescription>
            Line trend of order totals across recent orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OrdersLineChart orders={orders} />
        </CardContent>
      </Card>

      {/* Status Bars + Installment Graph Card */}
      <Card className="rounded-2xl shadow-2xs lg:col-span-5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Status &amp; Installment Graphs
            </CardTitle>
          </div>
          <CardDescription>
            Amount breakdown by status &amp; overall installment completion
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Status Horizontal Bars */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              By Order Status
            </p>
            {statusBars.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No status data available.
              </p>
            ) : (
              statusBars.map((bar) => (
                <div key={bar.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium capitalize text-foreground">
                      {bar.status} ({bar.count})
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatPkr(bar.total)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Installment Completion Graph */}
          <div className="space-y-2 rounded-xl border bg-muted/30 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                Installments Paid Progress
              </span>
              <span className="font-semibold text-primary">
                {installmentSummary.paidMonths}/{installmentSummary.totalMonths}{" "}
                months ({installmentSummary.completionPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${installmentSummary.completionPct}%` }}
              />
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
              <span>
                Total Payable: {formatPkr(installmentSummary.totalPayable)}
              </span>
              <span>
                Monthly Sum: {formatPkr(installmentSummary.totalMonthly)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrdersPage() {
  const [data, setData] = useState<StoreResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    variant_id: "",
    quantity: "1",
    unit_price: "1000",
  });
  const [posting, setPosting] = useState(false);
  const [postMsg, setPostMsg] = useState<string | null>(null);

  // Filter, search & pagination UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ordersPage, setOrdersPage] = useState(1);
  const [plansPage, setPlansPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHint(null);
    const res = await api<StoreResponse>("/api/store");
    if (res.ok) setData(res.data);
    else {
      setError(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  const postOrder = async () => {
    setPosting(true);
    setPostMsg(null);
    setHint(null);
    const res = await api("/api/store", {
      method: "POST",
      body: JSON.stringify({
        customer_name: form.customer_name || undefined,
        customer_phone: form.customer_phone || undefined,
        items: [
          {
            variant_id: form.variant_id,
            quantity: Number(form.quantity),
            unit_price: Number(form.unit_price),
          },
        ],
      }),
    });
    if (res.ok) {
      setPostMsg("Order created (audit event written).");
      setOrdersPage(1);
      await load();
    } else {
      setPostMsg(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setPosting(false);
  };

  const estimatedLineTotal = useMemo(() => {
    const qty = Math.max(0, Number(form.quantity) || 0);
    const price = Math.max(0, Number(form.unit_price) || 0);
    return qty * price;
  }, [form.quantity, form.unit_price]);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>([
      "pending",
      "confirmed",
      "delivered",
      "cancelled",
    ]);
    for (const o of data?.orders ?? []) {
      if (o.status) set.add(o.status.toLowerCase());
    }
    return ["all", ...Array.from(set)];
  }, [data?.orders]);

  const filteredOrders = useMemo(() => {
    const list = data?.orders ?? [];
    const q = searchTerm.trim().toLowerCase();
    return list.filter((o) => {
      const matchesStatus =
        statusFilter === "all" ||
        (o.status || "").toLowerCase() === statusFilter.toLowerCase();
      const matchesQuery =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.channel.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [data?.orders, searchTerm, statusFilter]);

  const totalOrderPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PAGE_SIZE)
  );
  const safeOrdersPage = clampPage(ordersPage, totalOrderPages);
  const paginatedOrders = useMemo(() => {
    const start = (safeOrdersPage - 1) * ORDERS_PAGE_SIZE;
    return filteredOrders.slice(start, start + ORDERS_PAGE_SIZE);
  }, [filteredOrders, safeOrdersPage]);

  const plansList = useMemo(
    () => data?.installment_plans ?? [],
    [data?.installment_plans]
  );
  const totalPlanPages = Math.max(
    1,
    Math.ceil(plansList.length / PLANS_PAGE_SIZE)
  );
  const safePlansPage = clampPage(plansPage, totalPlanPages);
  const paginatedPlans = useMemo(() => {
    const start = (safePlansPage - 1) * PLANS_PAGE_SIZE;
    return plansList.slice(start, start + PLANS_PAGE_SIZE);
  }, [plansList, safePlansPage]);

  const summary = useMemo(() => {
    const ordersArr = data?.orders ?? [];
    const plansArr = data?.installment_plans ?? [];
    const totalOrdersAmount = ordersArr
      .filter((o) => (o.status || "").toLowerCase() !== "cancelled")
      .reduce((acc, o) => acc + (parseFloat(o.total_amount) || 0), 0);

    const activePlans = plansArr.filter(
      (p) => (p.status || "").toLowerCase() === "active"
    ).length;

    return {
      orderCount: ordersArr.length,
      totalOrdersAmount,
      activePlans,
      policyCount: data?.policies.length ?? 0,
    };
  }, [data]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Shahmeer Electronics • SmartElectro</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Orders &amp; Installment Plans
          </h1>
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading orders…"
              : "GET/POST /api/store — policies are public; orders are phone-scoped for customers."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => load()}
          disabled={loading}
          className="h-9 self-start rounded-xl sm:self-auto"
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Error Card */}
      {error && (
        <Card className="rounded-2xl border-destructive/40 bg-destructive/5">
          <CardHeader className="flex flex-row items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <CardTitle className="text-base text-destructive">
                Request failed
              </CardTitle>
              <CardDescription>{error}</CardDescription>
            </div>
          </CardHeader>
          {hint && (
            <CardContent className="text-sm text-muted-foreground">
              {hint}
            </CardContent>
          )}
        </Card>
      )}

      {/* Loading Skeletons */}
      {loading && !data && (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-2xl border bg-card"
            />
          ))}
        </div>
      )}

      {data && (
        <>
          {/* Quick Overview Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="rounded-2xl shadow-2xs">
              <CardHeader className="pb-2">
                <CardDescription>Active Orders Volume</CardDescription>
                <CardTitle className="text-xl font-bold sm:text-2xl">
                  {formatPkr(summary.totalOrdersAmount)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.orderCount} total visible orders
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-2xs">
              <CardHeader className="pb-2">
                <CardDescription>Installment Plans</CardDescription>
                <CardTitle className="text-xl font-bold sm:text-2xl">
                  {summary.activePlans} Active
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {plansList.length} total plans on record
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-2xs">
              <CardHeader className="pb-2">
                <CardDescription>Store Policies</CardDescription>
                <CardTitle className="text-xl font-bold sm:text-2xl">
                  {summary.policyCount}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Publicly available terms</span>
              </CardContent>
            </Card>
          </div>

          {/* Line Chart & Graphs */}
          <OrdersGraphsCard orders={data.orders} plans={plansList} />

          {/* Store Policies */}
          <Card className="rounded-2xl shadow-2xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">
                Store policies ({data.policies.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {data.policies.map((p) => (
                <Badge
                  key={p.id}
                  variant="outline"
                  className="rounded-lg px-3 py-1 text-xs font-medium"
                >
                  {p.title_en}
                </Badge>
              ))}
              {data.policies.length === 0 && (
                <span className="text-sm text-muted-foreground">
                  No policies.
                </span>
              )}
            </CardContent>
          </Card>

          {/* Create Order Form */}
          <Card className="rounded-2xl shadow-2xs">
            <CardHeader>
              <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-primary" />
                <CardTitle className="text-base sm:text-lg">
                  Create order (signed-in customer or staff)
                </CardTitle>
              </div>
              <CardDescription>
                POST /api/store — paste a variant_id (see Inventory page), qty
                and unit price.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cname">Customer name</Label>
                  <Input
                    id="cname"
                    placeholder="e.g. Bilal Ahmed"
                    value={form.customer_name}
                    onChange={(e) =>
                      setForm({ ...form, customer_name: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="cphone">Customer phone</Label>
                  <Input
                    id="cphone"
                    placeholder="0300-1234567"
                    value={form.customer_phone}
                    onChange={(e) =>
                      setForm({ ...form, customer_phone: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="vid">Variant id</Label>
                  <Input
                    id="vid"
                    placeholder="uuid"
                    value={form.variant_id}
                    onChange={(e) =>
                      setForm({ ...form, variant_id: e.target.value })
                    }
                    className="rounded-xl font-mono text-xs sm:text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="qty">Quantity</Label>
                  <Input
                    id="qty"
                    type="number"
                    min={1}
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="price">Unit price</Label>
                  <Input
                    id="price"
                    type="number"
                    value={form.unit_price}
                    onChange={(e) =>
                      setForm({ ...form, unit_price: e.target.value })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="flex flex-col justify-end gap-2 sm:col-span-2 lg:col-span-1">
                  <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Calculator className="h-3.5 w-3.5 text-primary" />
                      Line total preview
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatPkr(estimatedLineTotal)}
                    </span>
                  </div>
                  <Button
                    onClick={postOrder}
                    disabled={posting || !form.variant_id.trim()}
                    className="h-10 w-full rounded-xl"
                  >
                    {posting ? "Posting…" : "Create"}
                  </Button>
                </div>
              </div>

              {postMsg && (
                <p className="rounded-xl border bg-muted/40 px-3.5 py-2 text-sm text-foreground">
                  {postMsg}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Orders Table with Search, Status Filter & Pagination */}
          <Card className="rounded-2xl shadow-2xs">
            <CardHeader className="space-y-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base sm:text-lg">
                  Orders ({filteredOrders.length}
                  {filteredOrders.length !== data.orders.length
                    ? ` of ${data.orders.length}`
                    : ""}
                  )
                </CardTitle>
                <span className="text-xs text-muted-foreground">
                  Page {safeOrdersPage} of {totalOrderPages}
                </span>
              </div>

              {/* Search & Status Filter Controls */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setOrdersPage(1);
                    }}
                    placeholder="Search order #, customer, phone..."
                    className="h-9 rounded-xl pl-9 text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {availableStatuses.map((st) => {
                    const active =
                      statusFilter.toLowerCase() === st.toLowerCase();
                    return (
                      <Button
                        key={st}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        onClick={() => {
                          setStatusFilter(st);
                          setOrdersPage(1);
                        }}
                        className="h-8 rounded-lg px-2.5 text-xs capitalize"
                      >
                        {st}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="overflow-x-auto rounded-xl border">
                <Table className="min-w-[680px]">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((o) => (
                      <TableRow
                        key={o.id}
                        className="transition-colors hover:bg-muted/30"
                      >
                        <TableCell className="font-mono text-xs font-medium">
                          {o.order_number}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {o.customer_name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {o.customer_phone}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs uppercase text-muted-foreground">
                          {o.channel}
                        </TableCell>
                        <TableCell className="text-xs capitalize">
                          {o.payment_method}
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={o.status} />
                        </TableCell>
                        <TableCell className="text-xs">
                          {o.order_items.length}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatPkr(o.total_amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                    {paginatedOrders.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          {data.orders.length === 0
                            ? "No orders visible (not signed in, or none for this phone)."
                            : "No orders match your search or status filter."}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Orders Pagination */}
              {totalOrderPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-muted-foreground">
                    Showing {(safeOrdersPage - 1) * ORDERS_PAGE_SIZE + 1}–
                    {Math.min(
                      safeOrdersPage * ORDERS_PAGE_SIZE,
                      filteredOrders.length
                    )}{" "}
                    of {filteredOrders.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safeOrdersPage <= 1}
                      onClick={() =>
                        setOrdersPage((page) =>
                          getAdjacentPage(page, totalOrderPages, -1)
                        )
                      }
                      className="h-8 rounded-lg"
                    >
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Prev
                    </Button>
                    {getPaginationItems(safeOrdersPage, totalOrderPages).map(
                      (pageNum, index) =>
                        pageNum === "ellipsis" ? (
                          <span
                            key={`orders-ellipsis-${index}`}
                            className="px-1 text-xs text-muted-foreground"
                          >
                            …
                          </span>
                        ) : (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={
                          pageNum === safeOrdersPage ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setOrdersPage(pageNum)}
                        aria-current={
                          pageNum === safeOrdersPage ? "page" : undefined
                        }
                        className="h-8 w-8 rounded-lg p-0 text-xs"
                      >
                        {pageNum}
                      </Button>
                        )
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safeOrdersPage >= totalOrderPages}
                      onClick={() =>
                        setOrdersPage((page) =>
                          getAdjacentPage(page, totalOrderPages, 1)
                        )
                      }
                      className="h-8 rounded-lg"
                    >
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Installment Plans Table + Progress + Pagination */}
          <Card className="rounded-2xl shadow-2xs">
            <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                <CardTitle className="text-base sm:text-lg">
                  Installment plans ({plansList.length})
                </CardTitle>
              </div>
              <span className="text-xs text-muted-foreground">
                Page {safePlansPage} of {totalPlanPages}
              </span>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="overflow-x-auto rounded-xl border">
                <Table className="min-w-[680px]">
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Payable</TableHead>
                      <TableHead className="text-right">Down</TableHead>
                      <TableHead className="text-right">Monthly</TableHead>
                      <TableHead>Paid Progress</TableHead>
                      <TableHead>Next due</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedPlans.map((p) => {
                      const tenure = Math.max(1, Number(p.tenure_months || 1));
                      const paid = Math.min(
                        tenure,
                        Number(p.installments_paid || 0)
                      );
                      const pct = Math.round((paid / tenure) * 100);

                      return (
                        <TableRow
                          key={p.id}
                          className="transition-colors hover:bg-muted/30"
                        >
                          <TableCell className="font-medium">
                            {p.customer_name}
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatPkr(p.total_payable)}
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground">
                            {formatPkr(p.down_payment)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatPkr(p.monthly_installment)}
                          </TableCell>
                          <TableCell className="w-40">
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span>
                                  {p.installments_paid}/{p.tenure_months}
                                </span>
                                <span className="text-muted-foreground">
                                  {pct}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full rounded-full bg-primary transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <CalendarClock className="h-3.5 w-3.5" />
                              {p.next_due_date
                                ? new Date(p.next_due_date).toLocaleDateString()
                                : "—"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <OrderStatusBadge status={p.status} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {paginatedPlans.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No installment plans found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Plans Pagination */}
              {totalPlanPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-muted-foreground">
                    Showing {(safePlansPage - 1) * PLANS_PAGE_SIZE + 1}–
                    {Math.min(
                      safePlansPage * PLANS_PAGE_SIZE,
                      plansList.length
                    )}{" "}
                    of {plansList.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safePlansPage <= 1}
                      onClick={() =>
                        setPlansPage((page) =>
                          getAdjacentPage(page, totalPlanPages, -1)
                        )
                      }
                      className="h-8 rounded-lg"
                    >
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Prev
                    </Button>
                    {getPaginationItems(safePlansPage, totalPlanPages).map(
                      (pageNum, index) =>
                        pageNum === "ellipsis" ? (
                          <span
                            key={`plans-ellipsis-${index}`}
                            className="px-1 text-xs text-muted-foreground"
                          >
                            …
                          </span>
                        ) : (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={
                          pageNum === safePlansPage ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setPlansPage(pageNum)}
                        aria-current={
                          pageNum === safePlansPage ? "page" : undefined
                        }
                        className="h-8 w-8 rounded-lg p-0 text-xs"
                      >
                        {pageNum}
                      </Button>
                        )
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={safePlansPage >= totalPlanPages}
                      onClick={() =>
                        setPlansPage((page) =>
                          getAdjacentPage(page, totalPlanPages, 1)
                        )
                      }
                      className="h-8 rounded-lg"
                    >
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}