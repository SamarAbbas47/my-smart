'use client';

import React, { Suspense, useEffect, useState, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { DeferredRender } from '@/components/deferred-render';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  clampPage,
  getAdjacentPage,
  getPaginationItems,
} from '@/lib/pagination';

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

const STAFF_ORDERS_PAGE_SIZE = 6;

const statusOptions = [
  'all',
  'pending',
  'confirmed',
  'completed',
  'cancelled',
];

function OrdersChartsFallback() {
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
          <div
            aria-hidden="true"
            className="h-65 w-full animate-pulse rounded-xl bg-muted"
          />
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
          <div
            aria-hidden="true"
            className="h-65 w-full animate-pulse rounded-xl bg-muted"
          />
        </CardContent>
      </Card>
    </section>
  );
}

const OrdersDashboardCharts = dynamic(
  () =>
    import('@/components/charts/orders-dashboard-charts').then(
      (module) => module.OrdersDashboardCharts
    ),
  { loading: OrdersChartsFallback }
);

function StaffOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [ordersPage, setOrdersPage] = useState(1);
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

  const totalOrderPages = Math.max(
    1,
    Math.ceil(orders.length / STAFF_ORDERS_PAGE_SIZE)
  );
  const safeOrdersPage = clampPage(ordersPage, totalOrderPages);
  const paginatedOrders = useMemo(() => {
    const start = (safeOrdersPage - 1) * STAFF_ORDERS_PAGE_SIZE;
    return orders.slice(start, start + STAFF_ORDERS_PAGE_SIZE);
  }, [orders, safeOrdersPage]);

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
      confirmed: 'bg-muted text-primary ring-ring',
      completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
      cancelled: 'bg-red-50 text-red-700 ring-red-200',
    };

    return styles[status] || 'bg-muted text-foreground ring-ring';
  };

  const formatCurrency = (amount: number) =>
    `Rs. ${amount.toLocaleString('en-PK')}`;

  return (
    <main className="min-h-screen overflow-x-hidden bg-muted/80 px-3 py-5 sm:px-5 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">

        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            className={`fixed right-3 top-4 z-50 flex max-w-[calc(100vw-24px)] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-primary-foreground shadow-xl sm:right-6 ${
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
              className="ml-2 text-primary-foreground hover:text-primary-foreground"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Page heading */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" />
              SHAHMEER ELECTRONICS
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Orders Overview
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Orders
            </button>
          </div>
        </section>

        {/* Analytics cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="rounded-2xl border-border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                  {analytics.total}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Current results</p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-primary">
                <ShoppingBag className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-amber-600">
                  {analytics.pending}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Awaiting verification</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock3 className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed Orders</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                  {analytics.completed}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Successfully delivered</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <PackageCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed Sales</p>
                <p className="mt-2 wrap-break-word text-2xl font-bold tracking-tight text-foreground">
                  {formatCurrency(analytics.sales)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Completed orders only</p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </section>

        <DeferredRender fallback={<OrdersChartsFallback />}>
          <OrdersDashboardCharts
            ready={Boolean(today)}
            lineChartData={lineChartData}
            pieChartData={pieChartData}
          />
        </DeferredRender>

        {/* Order status quick summary */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Pending', value: analytics.pending, color: 'bg-amber-500' },
            { label: 'Confirmed', value: analytics.confirmed, color: 'bg-primary' },
            { label: 'Completed', value: analytics.completed, color: 'bg-emerald-500' },
            { label: 'Cancelled', value: analytics.cancelled, color: 'bg-red-500' },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4"
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-lg font-bold text-foreground">{item.value}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Filters and search */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-foreground">Manage Orders</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search orders and update their verification status.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search order, customer or phone..."
                value={searchQuery}
                onChange={(e) => {
                  setLoading(true);
                  setOrdersPage(1);
                  setSearchQuery(e.target.value);
                }}
                className="h-11 w-full rounded-xl border border-border bg-muted pl-10 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary/30 focus:bg-card focus:ring-4 focus:ring-ring/10"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {statusOptions.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setLoading(true);
                 setOrdersPage(1);
                  setStatusFilter(tab);
                }}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                  statusFilter === tab
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-foreground hover:bg-muted'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Orders table */}
        <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-foreground">
                  Orders List
                </CardTitle>
                <CardDescription className="mt-1">
                  {orders.length} order(s) in current results
                </CardDescription>
              </div>

              <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-primary">
                Auto-refresh: 30 seconds
              </span>
            </div>
          </CardHeader>

          {loading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 rounded-2xl bg-muted p-4">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground">No orders found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try changing your filters or search query.
              </p>
              <button
                onClick={() => {
                  setOrdersPage(1);
                  setStatusFilter('all');
                  setSearchQuery('');
                  setLoading(true);
                }}
                className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left">
                <thead>
                  <tr className="bg-muted text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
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
                  {paginatedOrders.map((order) => (
                    <tr
                      key={order.id}
                      className={`transition hover:bg-muted/40 ${
                        order.status === 'pending' ? 'bg-amber-50/30' : 'bg-card'
                      }`}
                    >
                      <td className="px-5 py-4 font-semibold text-muted-foreground">
                        {order.serial_no}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-foreground">
                          {order.order_number}
                        </p>
                        <p className="mt-1 whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleString('en-PK', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">
                          {order.customer_name}
                        </p>
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {order.customer_phone}
                        </a>
                      </td>

                      <td className="max-w-[240px] px-5 py-4">
                        {order.order_items?.length > 0 ? (
                          <ul className="space-y-1.5">
                            {order.order_items.map((item) => (
                              <li key={item.id} className="text-xs text-foreground">
                                <span className="mr-1 font-bold text-foreground">
                                  {item.quantity}x
                                </span>
                                {item.variants?.products?.name || 'Product'}
                                {item.variants?.model_code && (
                                  <span className="ml-1 text-muted-foreground">
                                    ({item.variants.model_code})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-muted-foreground">No items</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-md bg-muted px-2 py-1 text-[11px] font-bold uppercase text-foreground">
                          {order.channel}
                        </span>
                        <p className="mt-1 text-xs capitalize text-muted-foreground">
                          {order.payment_method}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-foreground">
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
                                className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-primary-foreground transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {updatingId === order.id ? 'Updating...' : 'Verify Order'}
                              </button>

                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="rounded-lg border border-red-200 bg-card px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
                                className="whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
                              >
                                {updatingId === order.id ? 'Updating...' : 'Mark Delivered'}
                              </button>

                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="rounded-lg border border-red-200 bg-card px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {(order.status === 'completed' ||
                            order.status === 'cancelled') && (
                            <span className="text-xs font-medium text-muted-foreground">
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

        {totalOrderPages > 1 && (
          <nav
            aria-label="Staff orders pagination"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
          >
            <span className="text-xs text-muted-foreground">
              Showing {(safeOrdersPage - 1) * STAFF_ORDERS_PAGE_SIZE + 1}–
              {Math.min(
                safeOrdersPage * STAFF_ORDERS_PAGE_SIZE,
                orders.length
              )}{" "}
              of {orders.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safeOrdersPage <= 1}
                onClick={() =>
                  setOrdersPage((page) =>
                    getAdjacentPage(page, totalOrderPages, -1)
                  )
                }
                className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Prev
              </button>
              {getPaginationItems(safeOrdersPage, totalOrderPages).map(
                (pageNumber, index) =>
                  pageNumber === "ellipsis" ? (
                    <span
                      key={`staff-orders-ellipsis-${index}`}
                      className="px-1 text-xs text-muted-foreground"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setOrdersPage(pageNumber)}
                      aria-current={
                        pageNumber === safeOrdersPage ? "page" : undefined
                      }
                      className={`h-8 min-w-8 rounded-lg px-2 text-xs ${
                        pageNumber === safeOrdersPage
                          ? "bg-primary text-primary-foreground"
                          : "border border-border text-foreground"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  )
              )}
              <button
                type="button"
                disabled={safeOrdersPage >= totalOrderPages}
                onClick={() =>
                  setOrdersPage((page) =>
                    getAdjacentPage(page, totalOrderPages, 1)
                  )
                }
                className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </button>
            </div>
          </nav>
        )}

        <p className="pb-2 text-center text-xs text-muted-foreground">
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
        <main className="flex min-h-screen items-center justify-center bg-muted/80">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      }
    >
      <StaffOrdersContent />
    </Suspense>
  );
}