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
import { api, unauthorizedHint } from "@/lib/api-client";

interface StockLevel {
  variant_id: string;
  variant_name: string | null;
  sku: string;
  model_code: string | null;
  product_name: string | null;
  low_stock_threshold: number;
  physical_stock: number;
  reserved_stock: number;
  available_stock: number;
  is_low_stock: boolean;
}

interface InventoryResponse {
  stock_levels: StockLevel[];
  movements: {
    id: string;
    variant_id: string;
    movement_type: string;
    qty_delta: number;
    unit_cost: string | null;
    created_at: string | null;
  }[];
  reservations: unknown[];
}

export default function InventoryPage() {
  const [data, setData] = useState<InventoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    variant_id: "",
    movement_type: "IN",
    qty: "1",
    unit_cost: "",
  });
  const [posting, setPosting] = useState(false);
  const [postMsg, setPostMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHint(null);
    const res = await api<InventoryResponse>("/api/inventory");
    if (res.ok) {
      setData(res.data);
      if (!form.variant_id && res.data.stock_levels[0]) {
        setForm((f) => ({ ...f, variant_id: res.data.stock_levels[0].sku ? res.data.stock_levels[0].variant_id : f.variant_id }));
      }
    } else {
      setError(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  const postMovement = async () => {
    setPosting(true);
    setPostMsg(null);
    const res = await api("/api/inventory", {
      method: "POST",
      body: JSON.stringify({
        variant_id: form.variant_id,
        movement_type: form.movement_type,
        quantity: Number(form.qty),
        unit_cost: form.unit_cost ? Number(form.unit_cost) : undefined,
      }),
    });
    if (res.ok) {
      setPostMsg("Movement recorded (audit event written).");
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
        <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        <p className="text-sm text-muted-foreground">
          {loading
            ? "Loading stock levels…"
            : "GET/POST /api/inventory — available = physical − active reservations."}
        </p>
      </div>

      {error && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Request failed</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          {hint && (
            <CardContent className="text-sm text-muted-foreground">{hint}</CardContent>
          )}
        </Card>
      )}

      {data && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Stock levels</CardTitle>
              <CardDescription>
                {data.stock_levels.length} variants · movements: {data.movements.length} (latest 200) ·
                active reservations: {data.reservations.length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Physical</TableHead>
                    <TableHead className="text-right">Reserved</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                    <TableHead>Low stock</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.stock_levels.map((s) => (
                    <TableRow key={s.variant_id}>
                      <TableCell className="font-mono text-xs">{s.sku}</TableCell>
                      <TableCell>{s.product_name ?? "—"}</TableCell>
                      <TableCell className="text-right">{s.physical_stock}</TableCell>
                      <TableCell className="text-right">{s.reserved_stock}</TableCell>
                      <TableCell className="text-right font-medium">{s.available_stock}</TableCell>
                      <TableCell>
                        {s.is_low_stock ? (
                          <Badge variant="destructive">low</Badge>
                        ) : (
                          <Badge variant="secondary">ok</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Record movement (staff)</CardTitle>
              <CardDescription>
                POST /api/inventory — OUT/SALE/DAMAGE/ADJUSTMENT_SUB become negative automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="variant">Variant</Label>
                <Select
                  id="variant"
                  value={form.variant_id}
                  onChange={(e) => setForm({ ...form, variant_id: e.target.value })}
                >
                  {data.stock_levels.map((s) => (
                    <option key={s.variant_id} value={s.variant_id}>
                      {s.sku} — {s.product_name ?? s.variant_name ?? "variant"}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="type">Type</Label>
                <Select
                  id="type"
                  value={form.movement_type}
                  onChange={(e) => setForm({ ...form, movement_type: e.target.value })}
                >
                  {["IN", "OUT", "SALE", "DAMAGE", "ADJUSTMENT_ADD", "ADJUSTMENT_SUB"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qty">Qty</Label>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cost">Unit cost (optional)</Label>
                <Input
                  id="cost"
                  type="number"
                  value={form.unit_cost}
                  onChange={(e) => setForm({ ...form, unit_cost: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={postMovement} disabled={posting || !form.variant_id}>
                  {posting ? "Posting…" : "Record"}
                </Button>
              </div>
              {postMsg && (
                <p className="text-sm text-muted-foreground sm:col-span-4">{postMsg}</p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
