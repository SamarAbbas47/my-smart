'use client';

import React, { useEffect, useState, useCallback } from 'react';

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

export default function StaffOrdersNotificationPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams({ resource: 'orders' });
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());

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

    // Har 30 seconds baad auto-refresh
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
          prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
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

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-lg shadow-lg border text-sm font-medium transition-all ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-red-600 text-white border-red-700'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Staff Order Notifications & Verification
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Website aur Chatbot se aane wale tamam orders yahan verify aur manage karein.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {pendingCount > 0 && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 text-amber-900 px-4 py-2 rounded-lg text-sm font-semibold animate-pulse">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                {pendingCount} Pending {pendingCount === 1 ? 'Order' : 'Orders'} Verification Ke Liye!
              </div>
            )}
            <button
              onClick={handleManualRefresh}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setLoading(true);
                  setStatusFilter(tab);
                }}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search Order #, Customer Name, ya Phone..."
            value={searchQuery}
            onChange={(e) => {
              setLoading(true);
              setSearchQuery(e.target.value);
            }}
            className="w-full md:w-80 px-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              Orders load ho rahe hain...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              Koi order nahi mila.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs uppercase text-slate-600 font-semibold">
                    <th className="py-3.5 px-4">Sr #</th>
                    <th className="py-3.5 px-4">Order #</th>
                    <th className="py-3.5 px-4">Customer Details</th>
                    <th className="py-3.5 px-4">Ordered Items</th>
                    <th className="py-3.5 px-4">Channel / Payment</th>
                    <th className="py-3.5 px-4">Total (PKR)</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className={`hover:bg-slate-50 transition ${
                        order.status === 'pending' ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      <td className="py-4 px-4 font-bold text-slate-900">
                        {order.serial_no}
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-900">
                          {order.order_number}
                        </div>
                        <div className="text-xs text-slate-500">
                          {new Date(order.created_at).toLocaleString('en-PK', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-medium text-slate-900">
                          {order.customer_name}
                        </div>
                        <a
                          href={`tel:${order.customer_phone}`}
                          className="text-xs text-blue-600 hover:underline font-medium"
                        >
                          {order.customer_phone}
                        </a>
                      </td>

                      <td className="py-4 px-4 max-w-xs">
                        {order.order_items && order.order_items.length > 0 ? (
                          <ul className="space-y-1">
                            {order.order_items.map((item) => (
                              <li key={item.id} className="text-xs text-slate-700">
                                <span className="font-semibold text-slate-900">
                                  {item.quantity}x
                                </span>{' '}
                                {item.variants?.products?.name || 'Product'}{' '}
                                {item.variants?.model_code && (
                                  <span className="text-slate-500">
                                    ({item.variants.model_code})
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-700 rounded uppercase">
                          {order.channel}
                        </span>
                        <div className="text-xs text-slate-500 mt-1 capitalize">
                          {order.payment_method}
                        </div>
                      </td>

                      <td className="py-4 px-4 font-bold text-slate-900">
                        Rs. {Number(order.total_amount).toLocaleString()}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadge(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {order.status === 'pending' && (
                            <>
                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'confirmed')}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition"
                              >
                                {updatingId === order.id ? '...' : 'Verify Order'}
                              </button>
                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition"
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
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition"
                              >
                                {updatingId === order.id ? '...' : 'Mark Delivered'}
                              </button>
                              <button
                                disabled={updatingId === order.id}
                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                className="px-3 py-1.5 bg-slate-200 hover:bg-red-600 hover:text-white disabled:opacity-50 text-slate-700 text-xs font-semibold rounded-lg transition"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {(order.status === 'completed' ||
                            order.status === 'cancelled') && (
                            <span className="text-xs text-slate-400 italic">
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
        </div>
      </div>
    </div>
  );
}