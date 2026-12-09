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
import { api } from "@/lib/api-client";

interface HealthResponse {
  status: string;
  database: string;
  orm: string;
  latencyMs: number;
  timestamp: string;
  error?: string;
}

export default function HealthPage() {
  const [result, setResult] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await api<HealthResponse>("/api/health");
    if (res.ok) setResult(res.data);
    else setError(`${res.status}: ${res.error}`);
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
          <h1 className="text-2xl font-semibold tracking-tight">Health Check</h1>
          <p className="text-sm text-muted-foreground">
            GET /api/health — Prisma ping against Supabase PostgreSQL.
          </p>
        </div>
        <Button onClick={load} disabled={loading}>
          {loading ? "Checking…" : "Re-check"}
        </Button>
      </div>

      {error && (
        <Card>
          <CardHeader>
            <CardTitle className="text-destructive">Request failed</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {result && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <CardTitle>Status</CardTitle>
              <Badge variant={result.status === "ok" ? "default" : "destructive"}>
                {result.status}
              </Badge>
              <Badge variant="outline">{result.database}</Badge>
            </div>
            <CardDescription>
              ORM: {result.orm} · checked at {new Date(result.timestamp).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="flex justify-between border-b pb-2">
              <span className="text-muted-foreground">DB latency</span>
              <span className="font-mono">{result.latencyMs} ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Error</span>
              <span className="font-mono">{result.error ?? "—"}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
