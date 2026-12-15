// src/app/orders/checkout/page.tsx   →   route: /orders/checkout?model=XXX&color=YYY
'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { HAIER_CATALOG } from '../../data/haier-catalog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api, unauthorizedHint } from '@/lib/api-client';

const formatPKR = (amount: number) => `PKR ${amount.toLocaleString()}`;

function Checkout() {
  const params = useSearchParams();
  const product = HAIER_CATALOG.find((p) => p.id === params.get('model'));
  const colorParam = params.get('color');

  const [color, setColor] = useState(
    product?.colors.find((c) => c === colorParam) ?? product?.colors[0] ?? 'Standard'
  );
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [posting, setPosting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!product) {
    return (
      <p className="text-sm">
        Product nahi mila.{' '}
        <Link href="/ai-chart" className="text-blue-700 underline">
          Chat par wapas jayein
        </Link>
      </p>
    );
  }

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setError(null);

    const res = await api<{ order?: { order_number?: string } }>('/api/store', {
      method: 'POST',
      body: JSON.stringify({
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        items: [
          {
            variant_id: product.id, // Model code ("HRF-346IPGA") ya UUID dono support hain
            color: color,           // Selected color variant match karne ke liye
            quantity,
            unit_price: product.price_pkr,
          },
        ],
      }),
    });

    if (res.ok) {
      setOrderNumber(res.data?.order?.order_number ?? null);
      setPlaced(true);
    } else {
      setError(unauthorizedHint(res.status) || `${res.status}: ${res.error}`);
    }
    setPosting(false);
  };

  if (placed) {
    return (
      <div className="space-y-3 rounded-xl border p-4 text-sm">
        <p className="text-lg font-semibold text-green-700"> Your order is confirmed ...Thank you for placing order !</p>
        {orderNumber && (
          <p className="font-mono text-xs text-muted-foreground">
            Order No: <span className="font-semibold text-foreground">{orderNumber}</span>
          </p>
        )}
        <p>
          {quantity} × {product.name} ({color})
        </p>
        <p className="font-medium">Total: {formatPKR(product.price_pkr * quantity)}</p>
        <Link href="/ai-chart" className="inline-block text-blue-700 underline">
          Back to chat
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/ai-chart" className="text-sm text-blue-700">
        Go to chat
      </Link>

      {/* Product specification */}
      <section className="space-y-3 rounded-xl border p-4">
        <div>
          <h1 className="text-lg font-semibold">{product.name}</h1>
          <p className="text-xs text-muted-foreground">
            {product.id} • {product.category} • {product.series}
          </p>
        </div>
        <p className="text-sm">{product.specs}</p>
        <p className="font-bold">{formatPKR(product.price_pkr)}</p>
      </section>

      {/* Order form */}
      <form onSubmit={placeOrder} className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Color</p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <Button
                key={c}
                type="button"
                size="sm"
                variant={color === c ? 'default' : 'outline'}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
              >
                {c}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="qty">Quantity</Label>
          <Input
            id="qty"
            type="number"
            min={1}
            step={1}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="flex justify-between border-t pt-3 font-semibold">
          <span>Total</span>
          <span>{formatPKR(product.price_pkr * quantity)}</span>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button type="submit" className="w-full" disabled={posting}>
          {posting ? 'Order in processing …' : 'Confirm Order'}
        </Button>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-lg p-4">
      {/* useSearchParams ke liye Suspense zaroori hai */}
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Checkout />
      </Suspense>
    </div>
  );
}