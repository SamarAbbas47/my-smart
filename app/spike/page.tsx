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
import { api, unauthorizedHint } from "@/lib/api-client";

interface SpikeResponse {
  ok: boolean;
  actor: { id: string; role: string };
  metrics: {
    durationMs: number;
    counts: { products: number; variants: number; categories: number };
  };
  recentAudit: { id: string; action: string; entity_type: string }[];
}

export default function SpikePage() {
  const [data, setData] = useState<SpikeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHint(null);
    const res = await api<SpikeResponse>("/api/api-spike");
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">API Spike</h1>
          <p className="text-sm text-muted-foreground">
            GET /api/api-spike — counts and transaction duration against the seeded DB.
          </p>
        </div>
        <Button onClick={load} disabled={loading}>
          {loading ? "Loading…" : "Re-run"}
        </Button>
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="py-4">
            <CardHeader>
              <CardDescription>Query duration</CardDescription>
              <CardTitle className="font-mono">{data.metrics.durationMs} ms</CardTitle>
            </CardHeader>
          </Card>
          <Card className="py-4">
            <CardHeader>
              <CardDescription>Products</CardDescription>
              <CardTitle className="font-mono">{data.metrics.counts.products}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="py-4">
            <CardHeader>
              <CardDescription>Variants</CardDescription>
              <CardTitle className="font-mono">{data.metrics.counts.variants}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="py-4">
            <CardHeader>
              <CardDescription>Actor role</CardDescription>
              <CardTitle>
                <Badge>{data.actor.role}</Badge>
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="sm:col-span-2 lg:col-span-4">
            <CardHeader>
              <CardTitle>Recent audit</CardTitle>
              <CardDescription>5 latest events returned by the spike query.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {data.recentAudit.map((a) => (
                <Badge key={a.id} variant="outline">
                  {a.action} · {a.entity_type}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
