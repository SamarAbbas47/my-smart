'use client';

import React, { Suspense, useEffect, useState, useCallback, useMemo } from 'react';
import {
  RefreshCw,
  Search,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  PackageCheck,
  TrendingUp,
  Phone,
  XCircle,
  Loader2,
  ClipboardList,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: string | number;
  line_total: string | number;
  variants?: {
    model_code?: string | null;
    variant_name?: string | null;
    products?: {
      name: string;
      model_number?: string | null;
    } | null;
  } | null;
}

interface Order {
  id: string;
  serial_no: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  channel: string;
  payment_method: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | string;
  total_amount: string | number;
  created_at: string;
  order_items: OrderItem[];
}

interface StoreGetResponse {
  orders?: Order[];
  error?: string;
}

interface StorePatchResponse {
  order?: Order;
  error?: string;
}

const statusOptions = [
  'all',
  'pending',
  'confirmed',
  'completed',
  'cancelled',
];

const lineChartConfig = {
  orders: {
    label: 'Orders',
    color: '#2563eb',
  },
} satisfies ChartConfig;

const pieChartConfig = {
  pending: {
    label: 'Pending',
    color: '#f59e0b',
  },
  confirmed: {
    label: 'Confirmed',
    color: '#3b82f6',
  },
  completed: {
    label: 'Completed',
    color: '#10b981',
  },
  cancelled: {
    label: 'Cancelled',
    color: '#ef4444',
  },
} satisfies ChartConfig;

function StaffOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [today, setToday] = useState<Date | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Set current date on the client only (avoids Next.js prerender error & sync setState lint rule)
  useEffect(() => {
    const id = setTimeout(() => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      setToday(now);
    }, 0);

    return () => clearTimeout(id);
  }, []);

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams({ resource: 'orders' });

    if (statusFilter !== 'all') {
      params.set('status', statusFilter);
    }

    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }

    const res = await fetch(`/api/store?${params.toString()}`, {
      cache: 'no-store',
    });

    const data: StoreGetResponse = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Orders load nahi ho sakay');
    }

    return data.orders ?? [];
  }, [statusFilter, searchQuery]);

  const handleManualRefresh = useCallback(async () => {
    try {
      setLoading(true);
      const list = await loadOrders();
      setOrders(list);
      showToast('success', 'Orders successfully refresh ho gaye.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [loadOrders, showToast]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const list = await loadOrders();

        if (active) {
          setOrders(list);
        }
      } catch (err: unknown) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Network error';
          showToast('error', msg);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();

    const interval = setInterval(() => {
      void run();
    }, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [loadOrders, showToast]);

  const handleStatusUpdate = async (order: Order, newStatus: string) => {
    if (
      newStatus === 'cancelled' &&
      !window.confirm(
        `Kya aap waqai Order #${order.order_number} cancel karna chahte hain? Stock wapas add ho jayega.`
      )
    ) {
      return;
    }

    try {
      setUpdatingId(order.id);

      const res = await fetch('/api/store', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: order.id,
          status: newStatus,
        }),
      });

      const data: StorePatchResponse = await res.json();

      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: newStatus } : o
          )
        );

        showToast(
          'success',
          `Order ${order.order_number} ab "${newStatus.toUpperCase()}" ho gaya hai!`
        );
      } else {
        showToast(
          'error',
          data.error || 'Status update fail ho gaya (Staff/Owner login check karein)'
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Status update error';
      showToast('error', msg);
    } finally {
      setUpdatingId(null);
    }
  };

  // Analytics are calculated from the orders returned by the existing API.
  const analytics = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'pending').length;
    const confirmed = orders.filter((o) => o.status === 'confirmed').length;
    const completed = orders.filter((o) => o.status === 'completed').length;
    const cancelled = orders.filter((o) => o.status === 'cancelled').length;

    const sales = orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    return {
      total: orders.length,
      pending,
      confirmed,
      completed,
      cancelled,
      sales,
    };
  }, [orders]);

  const lineChartData = useMemo(() => {
    if (!today) return [];

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - index));

      return {
        date,
        label: date.toLocaleDateString('en-PK', {
          day: 'numeric',
          month: 'short',
        }),
        orders: 0,
      };
    });

    orders.forEach((order) => {
      const orderDate = new Date(order.created_at);
      orderDate.setHours(0, 0, 0, 0);

      const day = days.find(
        (item) => item.date.getTime() === orderDate.getTime()
      );

      if (day) {
        day.orders += 1;
      }
    });

    return days.map(({ label, orders: count }) => ({
      date: label,
      orders: count,
    }));
  }, [orders, today]);

  const pieChartData = useMemo(
    () =>
      [
        { status: 'pending', count: analytics.pending, fill: '#f59e0b' },
        { status: 'confirmed', count: analytics.confirmed, fill: '#3b82f6' },
        { status: 'completed', count: analytics.completed, fill: '#10b981' },
        { status: 'cancelled', count: analytics.cancelled, fill: '#ef4444' },
      ].filter((item) => item.count > 0),
    [analytics]
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-50 text-amber-700 ring-amber-200',
      confirmed: 'bg-blue-50 text-blue-700 ring-blue-200',
      completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
      cancelled: 'bg-red-50 text-red-700 ring-red-200',
    };

    return styles[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  };

  const formatCurrency = (amount: number) =>
    `Rs. ${amount.toLocaleString('en-PK')}`;

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50/80 px-3 py-5 sm:px-5 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">

        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            className={`fixed right-3 top-4 z-50 flex max-w-[calc(100vw-24px)] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl sm:right-6 ${
              toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <XCircle className="h-5 w-5 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="ml-2 text-white/80 hover:text-white"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Page heading */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              SHAHMEER ELECTRONICS
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Orders Overview
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage, verify and track customer orders received through your
              website and AI chatbot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {analytics.pending > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                <Clock3 className="h-4 w-4" />
                {analytics.pending} pending
              </div>
            )}

            <button
              onClick={handleManualRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Orders
            </button>
          </div>
        </section>

        {/* Analytics cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {analytics.total}
                </p>
                <p className="mt-1 text-xs text-slate-400">Current results</p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ShoppingBag className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-slate-500">Pending Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-amber-600">
                  {analytics.pending}
                </p>
                <p className="mt-1 text-xs text-slate-400">Awaiting verification</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock3 className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-slate-500">Completed Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                  {analytics.completed}
                </p>
                <p className="mt-1 text-xs text-slate-400">Successfully delivered</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <PackageCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-slate-500">Completed Sales</p>
                <p className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-slate-900">
                  {formatCurrency(analytics.sales)}
                </p>
                <p className="mt-1 text-xs text-slate-400">Completed orders only</p>
              </div>
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <TrendingUp className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <Card className="rounded-2xl border-slate-200 shadow-sm xl:col-span-3">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold text-slate-900">
                Order Activity
              </CardTitle>
              <CardDescription>
                Orders received over the last 7 days
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-2">
              {today ? (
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
                      dot={{ r: 4, fill: 'var(--color-orders)' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="h-65 w-full animate-pulse rounded-xl bg-slate-100" />
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm xl:col-span-2">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold text-slate-900">
                Order Status Distribution
              </CardTitle>
              <CardDescription>
                Breakdown of currently loaded orders
              </CardDescription>
            </CardHeader>

            <CardContent>
              {today && pieChartData.length > 0 ? (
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
                  <ClipboardList className="mb-3 h-10 w-10 text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600">
                    No order data available
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Status distribution will appear here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Order status quick summary */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Pending', value: analytics.pending, color: 'bg-amber-500' },
            { label: 'Confirmed', value: analytics.confirmed, color: 'bg-blue-500' },
            { label: 'Completed', value: analytics.completed, color: 'bg-emerald-500' },
            { label: 'Cancelled', value: analytics.cancelled, color: 'bg-red-500' },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-lg font-bold text-slate-900">{item.value}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Filters and search */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Manage Orders</h2>
              <p className="mt-1 text-sm text-slate-500">
                Search orders and update their verification status.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search order, customer or phone..."
                value={searchQuery}
                onChange={(e) => {
                  setLoading(true);
                  setSearchQuery(e.target.value);
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {statusOptions.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setLoading(true);
                  setStatusFilter(tab);
                }}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Orders table */}
        <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  Orders List
                </CardTitle>
                <CardDescription className="mt-1">
                  {orders.length} order(s) in current results
                </CardDescription>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                Auto-refresh: 30 seconds
              </span>
            </div>
          </CardHeader>

          {loading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-sm font-medium">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 rounded-2xl bg-slate-100 p-4">
                <ShoppingBag className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="font-semibold text-slate-800">No orders found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your filters or search query.
              </p>
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                  setLoading(true);
                }}
                className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Sr #</th>
                    <th className="px-5 py-4">Order Details</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Ordered Items</th>
                    <th className="px-5 py-4">Channel / Payment</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-sm">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className={`transition hover:bg-blue-50/40 ${
                        order.status === 'pending' ? 'bg-amber-50/30' : 'bg-white'
                      }`}
                    >
                      <td className="px-5 py-4 font-semibold text-slate-500">
                        {order.serial_no}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {order.order_number}
                        </p>
                        <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                          {new Date(order.created_at).toLocaleString('en-PK', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {order.customer_name}
                        </p>
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {order.customer_phone}
                        </a>
                      </td>

                      <td className="max-w-[240px] px-5 py-4">
                        {order.order_items?.length > 0 ? (
                          <ul className="space-y-1.5">
                            {order.order_items.map((item) => (
                              <li key={item.id} className="text-xs text-slate-600">
                                <span className="mr-1 font-bold text-slate-900">
                                  {item.quantity}x
                                </span>
                                {item.variants?.products?.name || 'Product'}
                                {item.variants?.model_code && (
                                  <span className="ml-1 text-slate-400">
                                    ({item.variants.model_code})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-slate-400">No items</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold uppercase text-slate-700">
                          {order.channel}
                        </span>
                        <p className="mt-1 text-xs capitalize text-slate-500">
                          {order.payment_method}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-900">
                        {formatCurrency(Number(order.total_amount))}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${getStatusBadge(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {order.status === 'pending' && (
                            <>
                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'confirmed')}
                                className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {updatingId === order.id ? 'Updating...' : 'Verify Order'}
                              </button>

                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {order.status === 'confirmed' && (
                            <>
                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'completed')}
                                className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                              >
                                {updatingId === order.id ? 'Updating...' : 'Mark Delivered'}
                              </button>

                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {(order.status === 'completed' ||
                            order.status === 'cancelled') && (
                            <span className="text-xs font-medium text-slate-400">
                              No actions
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className="pb-2 text-center text-xs text-slate-400">
          Shahmeer Electronics · Staff Order Management
        </p>
      </div>
    </main>
  );
}

export default function StaffOrdersNotificationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50/80">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </main>
      }
    >
      <StaffOrdersContent />
    </Suspense>
  );
}