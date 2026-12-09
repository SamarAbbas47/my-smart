"use client";

import { useCallback, useEffect, useState } from "react";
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
  variants: { id: string; sku: string; selling_price: string; variant_name: string | null }[];
}

interface CatalogResponse {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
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
      await load();
    } else {
      setPostMsg(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setPosting(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Products Admin</h1>
        <p className="text-sm text-muted-foreground">
          GET lists everything for staff; POST (create) is owner-only.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create product (owner)</CardTitle>
          <CardDescription>
            POST /api/products — name required; add one variant with SKU + price.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pcat">Category</Label>
            <Select
              id="pcat"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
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
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="psku">Variant SKU</Label>
            <Input
              id="psku"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pvprice">Variant price</Label>
            <Input
              id="pvprice"
              type="number"
              value={form.variant_price}
              onChange={(e) => setForm({ ...form, variant_price: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={postProduct} disabled={posting || !form.name}>
              {posting ? "Posting…" : "Create"}
            </Button>
          </div>
          {postMsg && (
            <p className="text-sm text-muted-foreground sm:col-span-3">{postMsg}</p>
          )}
        </CardContent>
      </Card>

      {error && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">List failed</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          {hint && (
            <CardContent className="text-sm text-muted-foreground">{hint}</CardContent>
          )}
        </Card>
      )}

      {!error && (
        <Card>
          <CardHeader>
            <CardTitle>{loading ? "Loading…" : `${products.length} products`}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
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
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.categories?.name ?? "—"}</TableCell>
                    <TableCell>{p.brands?.name ?? "—"}</TableCell>
                    <TableCell>{p.price != null ? formatPkr(p.price) : "—"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {p.variants.slice(0, 3).map((v) => (
                          <Badge key={v.id} variant="outline" className="font-mono text-xs">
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
                        <Badge variant="secondary">yes</Badge>
                      ) : (
                        <Badge variant="outline">no</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
