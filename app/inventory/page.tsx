
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search, RefreshCw, Package, Boxes, Warehouse, AlertTriangle,
  TrendingUp, TrendingDown, Plus, ArrowDownToLine,
  ChevronLeft, ChevronRight, Activity, X,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card';

type Category = { id: string; name: string; slug: string };
type Brand = { id: string; name: string; slug: string };

type Variant = {
  id: string;
  variant_name: string | null;
  sku: string | null;
  model_code: string | null;
  specs: unknown;
  selling_price: string | number;
};

type Product = {
  id: string;
  category_id: string;
  brand_id: string;
  name: string;
  description: string | null;
  model_number: string | null;
  warranty_info: string | null;
  price: string | number;
  image_url: string | null;
  is_active: boolean;
  updated_at: string;
  categories: Category | null;
  brands: Brand | null;
  variants: Variant[];
};

type StockLevel = {
  variant_id: string;
  variant_name: string | null;
  sku: string | null;
  model_code: string | null;
  product_name: string | null;
  low_stock_threshold: number;
  physical_stock: number;
  reserved_stock: number;
  available_stock: number;
  is_low_stock: boolean;
};

type Movement = {
  id: string;
  variant_id: string;
  movement_type: string;
  qty_delta: number;
  unit_cost: string | number | null;
  reference_id?: string | null;
  created_at: string;
  variants?: {
    id: string;
    variant_name: string | null;
    sku: string | null;
    model_code: string | null;
    products?: { id: string; name: string } | null;
  };
};

type CatalogResponse = {
  products?: Product[];
  categories?: Category[];
  brands?: Brand[];
  error?: string;
};

type InventoryResponse = {
  stock_levels?: StockLevel[];
  movements?: Movement[];
  error?: string;
};

const PAGE_SIZE = 20;

const money = (value: number | string) =>
  `Rs. ${Number(value || 0).toLocaleString('en-PK', {
    maximumFractionDigits: 2,
  })}`;

const number = (value: number) =>
  Number(value || 0).toLocaleString('en-PK');

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [stockLevels, setStockLevels] = useState<StockLevel[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [showMovementForm, setShowMovementForm] = useState(false);
  const [savingMovement, setSavingMovement] = useState(false);
  const [movementMessage, setMovementMessage] = useState('');

  const [variantId, setVariantId] = useState('');
  const [movementType, setMovementType] = useState('IN');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [movementNote, setMovementNote] = useState('');

  const loadData = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
      setError('');
    }

    try {
      const [catalogRes, inventoryRes] = await Promise.all([
        fetch('/api/catalog', { cache: 'no-store' }),
        fetch('/api/inventory', { cache: 'no-store' }),
      ]);

      const [catalogData, inventoryData]: [
        CatalogResponse,
        InventoryResponse,
      ] = await Promise.all([catalogRes.json(), inventoryRes.json()]);

      if (!catalogRes.ok) {
        throw new Error(catalogData.error || 'Catalog data load nahi ho saka.');
      }

      if (!inventoryRes.ok) {
        throw new Error(inventoryData.error || 'Inventory data load nahi ho saka. Login check karein.');
      }

      setProducts(catalogData.products ?? []);
      setCategories(catalogData.categories ?? []);
      setBrands(catalogData.brands ?? []);
      setStockLevels(inventoryData.stock_levels ?? []);
      setMovements(inventoryData.movements ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Data load karne mein error.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadData]);

  const stockMap = useMemo(
    () => new Map(stockLevels.map((item) => [item.variant_id, item])),
    [stockLevels]
  );

  const stats = useMemo(() => {
    const physical = stockLevels.reduce((sum, item) => sum + item.physical_stock, 0);
    const reserved = stockLevels.reduce((sum, item) => sum + item.reserved_stock, 0);
    const available = stockLevels.reduce((sum, item) => sum + item.available_stock, 0);
    const low = stockLevels.filter(
      (item) => item.available_stock > 0 && item.is_low_stock
    ).length;
    const out = stockLevels.filter((item) => item.available_stock <= 0).length;

    return {
      products: products.length,
      variants: stockLevels.length,
      physical,
      reserved,
      available,
      low,
      out,
    };
  }, [products, stockLevels]);

  const enrichedProducts = useMemo(() => {
    return products.map((product) => {
      const productStocks = product.variants.map(
        (variant) => stockMap.get(variant.id)
      ).filter((item): item is StockLevel => Boolean(item));

      const physical = productStocks.reduce((sum, item) => sum + item.physical_stock, 0);
      const reserved = productStocks.reduce((sum, item) => sum + item.reserved_stock, 0);
      const available = productStocks.reduce((sum, item) => sum + item.available_stock, 0);
      const low = productStocks.some(
        (item) => item.available_stock > 0 && item.is_low_stock
      );
      const out = productStocks.length > 0 &&
        productStocks.every((item) => item.available_stock <= 0);

      return { ...product, physical, reserved, available, low, out, productStocks };
    });
  }, [products, stockMap]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enrichedProducts.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        (product.model_number ?? '').toLowerCase().includes(query) ||
        (product.brands?.name ?? '').toLowerCase().includes(query) ||
        product.variants.some((variant) =>
          [variant.sku, variant.model_code, variant.variant_name]
            .some((value) => (value ?? '').toLowerCase().includes(query))
        );

      const matchesCategory =
        categoryFilter === 'all' || product.category_id === categoryFilter;

      const matchesBrand =
        brandFilter === 'all' || product.brand_id === brandFilter;

      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'low' && product.low) ||
        (stockFilter === 'out' && product.out) ||
        (stockFilter === 'available' && !product.low && !product.out);

      return matchesSearch && matchesCategory && matchesBrand && matchesStock;
    });
  }, [enrichedProducts, search, categoryFilter, brandFilter, stockFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  const currentProducts = filteredProducts.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const categoryChart = useMemo(() => {
    return categories.map((category) => ({
      name: category.name,
      products: products.filter((product) => product.category_id === category.id).length,
    })).filter((item) => item.products > 0);
  }, [categories, products]);

  const stockChart = [
    { name: 'Available', value: Math.max(0, stats.available), color: '#10b981' },
    { name: 'Reserved', value: Math.max(0, stats.reserved), color: '#f59e0b' },
    { name: 'Out of stock', value: stats.out, color: '#ef4444' },
  ].filter((item) => item.value > 0);

  const handleMovementSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMovementMessage('');

    const qty = Number(quantity);

    if (!variantId || !Number.isFinite(qty) || qty <= 0) {
      setMovementMessage('Variant aur valid positive quantity select karein.');
      return;
    }

    setSavingMovement(true);

    try {
      const response = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variant_id: variantId,
          movement_type: movementType,
          qty_delta: qty,
          unit_cost: unitCost ? Number(unitCost) : null,
          note: movementNote || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Stock movement save nahi ho saka.');
      }

      setMovementMessage('Stock movement successfully record ho gaya.');
      setVariantId('');
      setQuantity('');
      setUnitCost('');
      setMovementNote('');

      await loadData(true);
    } catch (err) {
      setMovementMessage(err instanceof Error ? err.message : 'Movement save error.');
    } finally {
      setSavingMovement(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setBrandFilter('all');
    setStockFilter('all');
    setPage(1);
  };

  const hasFilters =
    search || categoryFilter !== 'all' || brandFilter !== 'all' || stockFilter !== 'all';

  return (
    <main className="min-h-screen bg-slate-50 px-3 py-5 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Header */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              SHAHMEER ELECTRONICS
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Inventory Management
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Monitor product stock, reservations, availability and inventory movements.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowMovementForm(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Record Movement
            </button>
            <button
              onClick={() => void loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
            <p>{error}</p>
            <button onClick={() => void loadData()} className="font-semibold underline">
              Try again
            </button>
          </div>
        )}

        {/* Summary cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total Products',
              value: number(stats.products),
              detail: `${number(stats.variants)} variants`,
              icon: Package,
              color: 'bg-blue-50 text-blue-600',
            },
            {
              label: 'Physical Stock',
              value: number(stats.physical),
              detail: 'Total recorded quantity',
              icon: Warehouse,
              color: 'bg-violet-50 text-violet-600',
            },
            {
              label: 'Reserved Stock',
              value: number(stats.reserved),
              detail: 'Active reservations',
              icon: Boxes,
              color: 'bg-amber-50 text-amber-600',
            },
            {
              label: 'Available Stock',
              value: number(stats.available),
              detail: 'Physical minus reserved',
              icon: TrendingUp,
              color: 'bg-emerald-50 text-emerald-600',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="rounded-2xl border-slate-200 shadow-sm">
                <CardContent className="flex items-center justify-between p-5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500">{item.label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                      {loading ? '—' : item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.detail}</p>
                  </div>
                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        {/* Alerts */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="rounded-xl bg-white p-3 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-900">Low stock variants</p>
              <p className="mt-1 text-2xl font-bold text-amber-700">{number(stats.low)}</p>
              <p className="text-xs text-amber-700">At or below configured threshold, excluding zero stock</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="rounded-xl bg-white p-3 text-red-600">
              <TrendingDown className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-red-900">Out of stock variants</p>
              <p className="mt-1 text-2xl font-bold text-red-700">{number(stats.out)}</p>
              <p className="text-xs text-red-700">No available quantity</p>
            </div>
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <Card className="rounded-2xl border-slate-200 shadow-sm xl:col-span-3">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Products by Category
              </CardTitle>
              <CardDescription>Number of active products in each category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] w-full">
                {categoryChart.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChart} margin={{ top: 10, right: 12, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="products" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No category data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm xl:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Stock Distribution
              </CardTitle>
              <CardDescription>Available, reserved and out-of-stock units/variants</CardDescription>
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
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    No stock data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Movement form */}
        {showMovementForm && (
          <Card className="rounded-2xl border-blue-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base font-bold">Record Stock Movement</CardTitle>
                <CardDescription className="mt-1">
                  Add incoming or outgoing stock for a product variant.
                </CardDescription>
              </div>
              <button
                onClick={() => {
                  setShowMovementForm(false);
                  setMovementMessage('');
                }}
                aria-label="Close movement form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMovementSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Product Variant *
                  </label>
                  <select
                    required
                    value={variantId}
                    onChange={(e) => setVariantId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="">Select variant</option>
                    {products.flatMap((product) =>
                      product.variants.map((variant) => (
                        <option key={variant.id} value={variant.id}>
                          {product.name} — {variant.variant_name || variant.model_code || variant.sku || variant.id}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Movement Type *
                  </label>
                  <select
                    value={movementType}
                    onChange={(e) => setMovementType(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="IN">Stock In</option>
                    <option value="OUT">Stock Out</option>
                    <option value="DAMAGE">Damage</option>
                    <option value="ADJUSTMENT_ADD">Adjustment Add</option>
                    <option value="ADJUSTMENT_SUB">Adjustment Subtract</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Unit Cost (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    placeholder="Rs. 0.00"
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Note (optional)
                  </label>
                  <input
                    value={movementNote}
                    onChange={(e) => setMovementNote(e.target.value)}
                    placeholder="Add a note about this movement"
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                {movementMessage && (
                  <p className="text-sm font-medium text-blue-700 md:col-span-2 xl:col-span-3">
                    {movementMessage}
                  </p>
                )}

                <div className="flex items-end md:col-span-2 xl:col-span-3">
                  <button
                    type="submit"
                    disabled={savingMovement}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {savingMovement ? 'Saving...' : 'Save Movement'}
                    <ArrowDownToLine className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Product filters */}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-bold">Product Inventory</CardTitle>
            <CardDescription>
              Search products and review stock availability for each variant.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search product, SKU, model..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>

              <select
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Brands</option>
                {brands.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => {
                  setStockFilter(e.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Stock Status</option>
                <option value="available">Available</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                <X className="h-4 w-4" /> Clear filters
              </button>
            )}
          </CardContent>
        </Card>

        {/* Products */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Inventory Products</h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProducts.length} matching products · Maximum 20 per page
              </p>
            </div>
            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              Page {page} of {totalPages}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : currentProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center">
              <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <h3 className="font-semibold text-slate-800">No products found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
              {hasFilters && (
                <button onClick={clearFilters} className="mt-4 text-sm font-semibold text-blue-600">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {currentProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden rounded-2xl border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex gap-4 p-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-9 w-9 text-slate-300" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase text-blue-700">
                          {product.brands?.name || 'No brand'}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                          {product.categories?.name || 'Uncategorized'}
                        </span>
                      </div>
                      <h3 className="line-clamp-2 font-bold text-slate-900">{product.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Model: {product.model_number || 'N/A'}
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-900">
                        {money(product.price)}
                      </p>
                    </div>
                  </div>

                  <CardContent className="space-y-3 border-t border-slate-100 pt-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-[10px] text-slate-500">Physical</p>
                        <p className="mt-1 text-lg font-bold text-slate-800">{number(product.physical)}</p>
                      </div>
                      <div className="rounded-lg bg-amber-50 p-2">
                        <p className="text-[10px] text-amber-700">Reserved</p>
                        <p className="mt-1 text-lg font-bold text-amber-800">{number(product.reserved)}</p>
                      </div>
                      <div className="rounded-lg bg-emerald-50 p-2">
                        <p className="text-[10px] text-emerald-700">Available</p>
                        <p className="mt-1 text-lg font-bold text-emerald-800">{number(product.available)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">
                        {product.variants.length} variant(s)
                      </span>
                      {product.out ? (
                        <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                          Out of stock
                        </span>
                      ) : product.low ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          Low stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          In stock
                        </span>
                      )}
                    </div>

                    {product.variants.length > 0 && (
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Variant stock details
                        </p>
                        {product.variants.map((variant) => {
                          const stock = stockMap.get(variant.id);
                          return (
                            <div key={variant.id} className="flex items-center justify-between gap-3 text-xs">
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-700">
                                  {variant.variant_name || variant.model_code || 'Variant'}
                                </p>
                                <p className="truncate text-slate-400">
                                  SKU: {variant.sku || 'N/A'}
                                </p>
                              </div>
                              <div className="shrink-0 text-right">
                                <p className="font-bold text-slate-800">
                                  {stock ? number(stock.available_stock) : '—'} available
                                </p>
                                <p className="text-slate-400">
                                  {stock ? `${stock.physical_stock} physical · ${stock.reserved_stock} reserved` : 'Stock unavailable'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredProducts.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Showing{' '}
                <strong>{(page - 1) * PAGE_SIZE + 1}</strong>
                {' '}to{' '}
                <strong>{Math.min(page * PAGE_SIZE, filteredProducts.length)}</strong>
                {' '}of <strong>{filteredProducts.length}</strong> products
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter((pageNumber) =>
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    Math.abs(pageNumber - page) <= 1
                  )
                  .map((pageNumber, index, visiblePages) => (
                    <span key={pageNumber} className="contents">
                      {index > 0 && visiblePages[index - 1] !== pageNumber - 1 && (
                        <span className="px-1 text-slate-400">…</span>
                      )}
                      <button
                        onClick={() => setPage(pageNumber)}
                        className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold ${
                          page === pageNumber
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    </span>
                  ))}

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Recent movements */}
        <Card className="overflow-hidden rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  Recent Inventory Movements
                </CardTitle>
                <CardDescription className="mt-1">
                  Latest stock changes recorded in the inventory system.
                </CardDescription>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                Latest {movements.length} records
              </span>
            </div>
          </CardHeader>

          {movements.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              <Activity className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              No inventory movements recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product / Variant</th>
                    <th className="px-5 py-3">Movement</th>
                    <th className="px-5 py-3">Quantity Change</th>
                    <th className="px-5 py-3">Unit Cost</th>
                    <th className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movements.slice(0, 20).map((movement) => (
                    <tr key={movement.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {movement.variants?.products?.name || 'Product'}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {movement.variants?.variant_name || movement.variants?.sku || movement.variant_id}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {movement.movement_type}
                        </span>
                      </td>
                      <td className={`px-5 py-4 font-bold ${
                        movement.qty_delta >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {movement.qty_delta > 0 ? '+' : ''}{movement.qty_delta}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {movement.unit_cost == null ? '—' : money(movement.unit_cost)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(movement.created_at).toLocaleString('en-PK', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <p className="pb-2 text-center text-xs text-slate-400">
          Shahmeer Electronics · Inventory Management
        </p>
      </div>
    </main>
  );
}
