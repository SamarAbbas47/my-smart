"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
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
import { api, formatPkr } from "@/lib/api-client";

interface CatalogVariant {
  id: string;
  variant_name: string | null;
  sku: string;
  model_code: string | null;
  selling_price: string;
}

interface CatalogProduct {
  id: string;
  name: string;
  description: string | null;
  model_number: string | null;
  price: string | null;
  is_active: boolean;
  categories: { id: string; name: string } | null;
  brands: { id: string; name: string } | null;
  variants: CatalogVariant[];
}

interface CatalogResponse {
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
  products: CatalogProduct[];
}

export default function CatalogPage() {
  const { status } = useSession();
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (brandId) params.set("brandId", brandId);
    const qs = params.toString();
    const res = await api<CatalogResponse>(`/api/catalog${qs ? `?${qs}` : ""}`);
    if (res.ok) setData(res.data);
    else setError(`${res.status}: ${res.error}`);
    setLoading(false);
  }, [search, categoryId, brandId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  const totalVariants = useMemo(
    () => data?.products.reduce((sum, p) => sum + p.variants.length, 0) ?? 0,
    [data]
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Catalog</h1>
        <p className="text-sm text-muted-foreground">
          GET /api/catalog — {data ? `${data.products.length} products · ${totalVariants} variants · ${data.categories.length} categories · ${data.brands.length} brands` : "loading…"}
        </p>
      </div>

      {status === "unauthenticated" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-accent/40 px-4 py-3 text-sm">
          <span>
            You are browsing as a guest. Sign in is required to place orders
            and see your installment plans.
          </span>
          <Link
            href="/login"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
          >
            Sign in to buy
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="name, model, SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category">Category</Label>
          <Select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All</option>
            {data?.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="brand">Brand</Label>
          <Select id="brand" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
            <option value="">All</option>
            {data?.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-end">
          <Button onClick={load} disabled={loading}>
            {loading ? "Loading…" : "Apply"}
          </Button>
        </div>
      </div>

      {error && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Request failed</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.products.map((p) => (
          <Card key={p.id} className="gap-3 py-4">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{p.name}</CardTitle>
                {p.is_active ? (
                  <Badge variant="secondary">active</Badge>
                ) : (
                  <Badge variant="outline">inactive</Badge>
                )}
              </div>
              <CardDescription>
                {p.brands?.name ?? "No brand"} · {p.categories?.name ?? "No category"}
                {p.model_number ? ` · ${p.model_number}` : ""}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {p.price != null && (
                <div className="font-medium">{formatPkr(p.price)}</div>
              )}
              {p.variants.length > 0 && (
                <div className="flex flex-col gap-1">
                  {p.variants.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between gap-2 rounded-md border px-2 py-1 font-mono text-xs"
                    >
                      <span>{v.sku}</span>
                      <span>{formatPkr(v.selling_price)}</span>
                    </div>
                  ))}
                  {p.variants.length > 4 && (
                    <span className="text-xs text-muted-foreground">
                      +{p.variants.length - 4} more variants
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
