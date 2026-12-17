"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Boxes,
  PlusCircle,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  BarChart3,
  Layers,
  Tag,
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
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, formatPkr, unauthorizedHint } from "@/lib/api-client";

interface AdminProduct {
  id: string;
  name: string;
  is_active: boolean;
  price: string | null;
  categories: { id: string; name: string } | null;
  brands: { id: string; name: string } | null;
  variants: {
    id: string;
    sku: string;
    selling_price: string;
    variant_name: string | null;
  }[];
}

interface CatalogResponse {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}

const PRODUCTS_PAGE_SIZE = 6;

function getEffectiveProductPrice(p: AdminProduct): number {
  if (p.price != null && !Number.isNaN(parseFloat(p.price))) {
    return parseFloat(p.price);
  }
  if (p.variants.length > 0) {
    const vPrice = parseFloat(p.variants[0].selling_price);
    if (!Number.isNaN(vPrice)) return vPrice;
  }
  return 0;
}

// --- Price & Variant Line Chart ---

function ProductPriceLineChart({ products }: { products: AdminProduct[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    return products.slice(0, 12).map((p, idx) => ({
      id: p.id,
      name: p.name,
      category: p.categories?.name ?? "Uncategorized",
      price: getEffectiveProductPrice(p),
      variantCount: p.variants.length,
      shortLabel: `#${idx + 1}`,
    }));
  }, [products]);

  if (series.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        No product price points to plot yet.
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
  const maxPrice = Math.max(1000, ...series.map((d) => d.price));

  const points = series.map((d, i) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (series.length - 1)) * plotW;
    const y = padTop + plotH - (d.price / maxPrice) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map(
      (pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
    )
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const active =
    hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : null;

  return (
    <div className="space-y-3">
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          Price line across first {points.length} products (PKR)
        </span>
        {active ? (
          <span className="font-medium text-foreground">
            {active.name} ({active.variantCount} variants):{" "}
            <strong className="text-primary">{formatPkr(active.price)}</strong>
          </span>
        ) : (
          <span className="text-muted-foreground">
            Hover or tap a point to inspect price
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden rounded-xl border bg-muted/20 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full select-none overflow-visible"
          role="img"
          aria-label="Line chart of product prices in PKR"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH - ratio * plotH;
            const labelVal = Math.round(maxPrice * ratio);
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

          <path d={areaPath} className="fill-primary/10 transition-all" />

          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              strokeWidth={2.5}
              className="stroke-primary transition-all"
            />
          )}

          {points.map((pt, i) => {
            const isHovered = hoveredIdx === i;
            return (
              <g
                key={pt.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(isHovered ? null : i)}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  className="fill-primary stroke-background transition-all"
                  strokeWidth={2}
                />
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {pt.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// --- Category & Status Distribution Graphs ---

function CatalogGraphsSection({ products }: { products: AdminProduct[] }) {
  const categoryBars = useMemo(() => {
    const map: Record<string, { count: number; variants: number }> = {};
    for (const p of products) {
      const catName = p.categories?.name ?? "Uncategorized";
      if (!map[catName]) map[catName] = { count: 0, variants: 0 };
      map[catName].count += 1;
      map[catName].variants += p.variants.length;
    }
    const entries = Object.entries(map).sort((a, b) => b[1].count - a[1].count);
    const maxCount = Math.max(1, ...entries.map(([, v]) => v.count));
    return entries.map(([name, info]) => ({
      name,
      count: info.count,
      variants: info.variants,
      pct: Math.max(8, Math.round((info.count / maxCount) * 100)),
    }));
  }, [products]);

  const activeStats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.is_active).length;
    const inactive = total - active;
    const totalVariants = products.reduce(
      (sum, p) => sum + p.variants.length,
      0
    );
    const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
    return { total, active, inactive, totalVariants, activePct };
  }, [products]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="rounded-2xl shadow-2xs lg:col-span-7">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Product Price Trend Line
            </CardTitle>
          </div>
          <CardDescription>
            Line graph comparing base/variant prices across catalog items
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductPriceLineChart products={products} />
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-2xs lg:col-span-5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Category &amp; Active Graphs
            </CardTitle>
          </div>
          <CardDescription>
            Product count per category and active catalog ratio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Products by Category
            </p>
            {categoryBars.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No category data available.
              </p>
            ) : (
              categoryBars.slice(0, 5).map((bar) => (
                <div key={bar.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {bar.name}
                    </span>
                    <span className="text-muted-foreground">
                      {bar.count} items • {bar.variants} SKUs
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

          <div className="space-y-2 rounded-xl border bg-muted/30 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                Active Listing Ratio
              </span>
              <span className="font-semibold text-primary">
                {activeStats.active}/{activeStats.total} active (
                {activeStats.activePct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${activeStats.activePct}%` }}
              />
            </div>
            <div className="flex justify-between pt-1 text-[11px] text-muted-foreground">
              <span>Inactive: {activeStats.inactive}</span>
              <span>Total Variants: {activeStats.totalVariants}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [ref, setRef] = useState<CatalogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    category_id: "",
    brand_id: "",
    price: "",
    sku: "",
    variant_price: "",
  });
  const [posting, setPosting] = useState(false);
  const [postMsg, setPostMsg] = useState<string | null>(null);

  // Search, filter & pagination UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all"
  );
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHint(null);
    const [productsRes, refRes] = await Promise.all([
      api<{ products: AdminProduct[] }>("/api/products"),
      api<CatalogResponse>("/api/catalog"),
    ]);
    if (productsRes.ok) setProducts(productsRes.data.products);
    else {
      setError(`${productsRes.status}: ${productsRes.error}`);
      setHint(unauthorizedHint(productsRes.status));
    }
    if (refRes.ok) setRef(refRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  const postProduct = async () => {
    setPosting(true);
    setPostMsg(null);
    setHint(null);
    const res = await api("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        category_id: form.category_id || undefined,
        brand_id: form.brand_id || undefined,
        price: form.price ? Number(form.price) : undefined,
        variants: form.sku
          ? [
              {
                sku: form.sku,
                selling_price: Number(form.variant_price || form.price || 0),
                variant_name: form.sku,
              },
            ]
          : [],
      }),
    });
    if (res.ok) {
      setPostMsg("Product created (audit event written).");
      setPage(1);
      await load();
    } else {
      setPostMsg(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setPosting(false);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && p.is_active) ||
        (statusFilter === "inactive" && !p.is_active);
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.categories?.name ?? "").toLowerCase().includes(q) ||
        (p.brands?.name ?? "").toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [products, searchQuery, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PRODUCTS_PAGE_SIZE;
    return filteredProducts.slice(start, start + PRODUCTS_PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const pageNumbers = useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }, [totalPages, safePage]);

  const totalVariants = useMemo(
    () => products.reduce((acc, p) => acc + p.variants.length, 0),
    [products]
  );

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Boxes className="h-3.5 w-3.5" />
            <span>Shahmeer Electronics • Catalog Management</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Products Admin
          </h1>
          <p className="text-sm text-muted-foreground">
            GET lists everything for staff; POST (create) is owner-only.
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

      {/* Quick KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl shadow-2xs">
          <CardHeader className="pb-2">
            <CardDescription>Total Products</CardDescription>
            <CardTitle className="text-xl font-bold sm:text-2xl">
              {products.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Tag className="h-3.5 w-3.5 text-primary" />
            <span>
              {ref?.categories.length ?? 0} categories •{" "}
              {ref?.brands.length ?? 0} brands
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-2xs">
          <CardHeader className="pb-2">
            <CardDescription>Total SKU Variants</CardDescription>
            <CardTitle className="text-xl font-bold sm:text-2xl">
              {totalVariants}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>Configured selling variants</span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-2xs">
          <CardHeader className="pb-2">
            <CardDescription>Active Products</CardDescription>
            <CardTitle className="text-xl font-bold sm:text-2xl">
              {products.filter((p) => p.is_active).length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Visible in active catalog
          </CardContent>
        </Card>
      </div>

      {/* Graphs & Line Chart */}
      {!error && products.length > 0 && (
        <CatalogGraphsSection products={products} />
      )}

      {/* Create Product Form */}
      <Card className="rounded-2xl shadow-2xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-primary" />
            <CardTitle className="text-base sm:text-lg">
              Create product (owner)
            </CardTitle>
          </div>
          <CardDescription>
            POST /api/products — name required; add one variant with SKU + price.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g. Haier Split Inverter AC 1.5 Ton"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pcat">Category</Label>
              <Select
                id="pcat"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="rounded-xl"
              >
                <option value="">—</option>
                {ref?.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pbrand">Brand</Label>
              <Select
                id="pbrand"
                value={form.brand_id}
                onChange={(e) => setForm({ ...form, brand_id: e.target.value })}
                className="rounded-xl"
              >
                <option value="">—</option>
                {ref?.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pprice">Base price</Label>
              <Input
                id="pprice"
                type="number"
                placeholder="PKR"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="psku">Variant SKU</Label>
              <Input
                id="psku"
                placeholder="e.g. HSU-18HFC-INV"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="rounded-xl font-mono text-xs sm:text-sm"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pvprice">Variant price</Label>
              <Input
                id="pvprice"
                type="number"
                placeholder="PKR"
                value={form.variant_price}
                onChange={(e) =>
                  setForm({ ...form, variant_price: e.target.value })
                }
                className="rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={postProduct}
              disabled={posting || !form.name.trim()}
              className="h-10 rounded-xl px-5"
            >
              {posting ? "Posting…" : "Create"}
            </Button>
            {postMsg && (
              <p className="rounded-xl border bg-muted/40 px-3.5 py-2 text-sm text-foreground">
                {postMsg}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Error Card */}
      {error && (
        <Card className="rounded-2xl border-destructive/40 bg-destructive/5">
          <CardHeader className="flex flex-row items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <CardTitle className="text-base text-destructive">
                List failed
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

      {/* Products Table Card */}
      {!error && (
        <Card className="rounded-2xl shadow-2xs">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base sm:text-lg">
                {loading
                  ? "Loading…"
                  : `${filteredProducts.length} products${
                      filteredProducts.length !== products.length
                        ? ` (of ${products.length})`
                        : ""
                    }`}
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                Page {safePage} of {totalPages}
              </span>
            </div>

            {/* Search & Active Status Filter */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search product, SKU, category, brand..."
                  className="h-9 rounded-xl pl-9 text-xs sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["all", "active", "inactive"] as const).map((mode) => (
                  <Button
                    key={mode}
                    type="button"
                    size="sm"
                    variant={statusFilter === mode ? "default" : "outline"}
                    onClick={() => {
                      setStatusFilter(mode);
                      setPage(1);
                    }}
                    className="h-8 rounded-lg px-3 text-xs capitalize"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="overflow-x-auto rounded-xl border">
              <Table className="min-w-[680px]">
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Brand</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Variants</TableHead>
                    <TableHead>Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProducts.map((p) => (
                    <TableRow
                      key={p.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell className="font-medium text-foreground">
                        {p.name}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.categories?.name ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {p.brands?.name ?? "—"}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {p.price != null ? formatPkr(p.price) : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {p.variants.slice(0, 3).map((v) => (
                            <Badge
                              key={v.id}
                              variant="outline"
                              className="rounded-md font-mono text-xs"
                            >
                              {v.sku}
                            </Badge>
                          ))}
                          {p.variants.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{p.variants.length - 3}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {p.is_active ? (
                          <Badge className="gap-1 bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/15 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>yes</span>
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <XCircle className="h-3 w-3" />
                            <span>no</span>
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!loading && paginatedProducts.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-sm text-muted-foreground"
                      >
                        No products match your search or status filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
                <span className="text-xs text-muted-foreground">
                  Showing {(safePage - 1) * PRODUCTS_PAGE_SIZE + 1}–
                  {Math.min(
                    safePage * PRODUCTS_PAGE_SIZE,
                    filteredProducts.length
                  )}{" "}
                  of {filteredProducts.length}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 rounded-lg"
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Prev
                  </Button>
                  {pageNumbers.map((item, idx) =>
                    item === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1 text-xs text-muted-foreground"
                      >
                        …
                      </span>
                    ) : (
                      <Button
                        key={item}
                        type="button"
                        variant={item === safePage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(item)}
                        className="h-8 min-w-8 rounded-lg px-2 text-xs"
                      >
                        {item}
                      </Button>
                    )
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
      )}
    </div>
  );
}