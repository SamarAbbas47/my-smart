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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, formatPkr, unauthorizedHint } from "@/lib/api-client";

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
  order_items: { id: string; variant_id: string; quantity: number; unit_price: string; line_total: string }[];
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
        <h1 className="text-2xl font-semibold tracking-tight">Orders & Installment Plans</h1>
        <p className="text-sm text-muted-foreground">
          {loading
            ? "Loading orders…"
            : "GET/POST /api/store — policies are public; orders are phone-scoped for customers."}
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
              <CardTitle>Store policies ({data.policies.length})</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {data.policies.map((p) => (
                <Badge key={p.id} variant="outline">
                  {p.title_en}
                </Badge>
              ))}
              {data.policies.length === 0 && (
                <span className="text-sm text-muted-foreground">No policies.</span>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Create order (signed-in customer or staff)</CardTitle>
              <CardDescription>
                POST /api/store — paste a variant_id (see Inventory page), qty and unit price.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cname">Customer name</Label>
                <Input
                  id="cname"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="cphone">Customer phone</Label>
                <Input
                  id="cphone"
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vid">Variant id</Label>
                <Input
                  id="vid"
                  placeholder="uuid"
                  value={form.variant_id}
                  onChange={(e) => setForm({ ...form, variant_id: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="qty">Quantity</Label>
                <Input
                  id="qty"
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="price">Unit price</Label>
                <Input
                  id="price"
                  type="number"
                  value={form.unit_price}
                  onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={postOrder} disabled={posting || !form.variant_id}>
                  {posting ? "Posting…" : "Create"}
                </Button>
              </div>
              {postMsg && (
                <p className="text-sm text-muted-foreground sm:col-span-3">{postMsg}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Orders ({data.orders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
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
                  {data.orders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs">{o.order_number}</TableCell>
                      <TableCell>
                        {o.customer_name}
                        <div className="text-xs text-muted-foreground">{o.customer_phone}</div>
                      </TableCell>
                      <TableCell>{o.channel}</TableCell>
                      <TableCell>{o.payment_method}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{o.status}</Badge>
                      </TableCell>
                      <TableCell>{o.order_items.length}</TableCell>
                      <TableCell className="text-right">{formatPkr(o.total_amount)}</TableCell>
                    </TableRow>
                  ))}
                  {data.orders.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-sm text-muted-foreground">
                        No orders visible (not signed in, or none for this phone).
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Installment plans ({data.installment_plans.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Payable</TableHead>
                    <TableHead className="text-right">Down</TableHead>
                    <TableHead className="text-right">Monthly</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead>Next due</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.installment_plans.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.customer_name}</TableCell>
                      <TableCell className="text-right">{formatPkr(p.total_payable)}</TableCell>
                      <TableCell className="text-right">{formatPkr(p.down_payment)}</TableCell>
                      <TableCell className="text-right">{formatPkr(p.monthly_installment)}</TableCell>
                      <TableCell className="text-right">
                        {p.installments_paid}/{p.tenure_months}
                      </TableCell>
                      <TableCell>
                        {p.next_due_date
                          ? new Date(p.next_due_date).toLocaleDateString()
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.status === "active" ? "secondary" : "outline"}>
                          {p.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
