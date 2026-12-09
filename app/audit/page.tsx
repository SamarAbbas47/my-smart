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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, unauthorizedHint } from "@/lib/api-client";

interface AuditEvent {
  id: string;
  entity_type: string;
  entity_id: string | null;
  action: string;
  actor_id: string | null;
  details: unknown;
  created_at: string | null;
}

export default function AuditPage() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [entityType, setEntityType] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHint(null);
    const qs = entityType ? `?entityType=${encodeURIComponent(entityType)}` : "";
    const res = await api<{ events: AuditEvent[] }>(`/api/audit-events${qs}`);
    if (res.ok) setEvents(res.data.events);
    else {
      setError(`${res.status}: ${res.error}`);
      setHint(unauthorizedHint(res.status));
    }
    setLoading(false);
  }, [entityType]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount
    load();
  }, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Audit Events</h1>
        <p className="text-sm text-muted-foreground">
          GET /api/audit-events — owner/sales_staff only, latest 100.
        </p>
      </div>

      <div className="flex items-end gap-2">
        <div className="flex flex-col gap-1.5">
          <Input
            placeholder="Filter by entity_type (products, orders…)"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
        </div>
        <Button onClick={load} disabled={loading}>
          {loading ? "Loading…" : "Apply"}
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

      {!error && (
        <Card>
          <CardHeader>
            <CardTitle>{events.length} events</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <Badge variant="outline">{e.action}</Badge>
                    </TableCell>
                    <TableCell>{e.entity_type}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {e.actor_id?.slice(0, 8) ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-80 truncate font-mono text-xs">
                      {JSON.stringify(e.details)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {e.created_at
                        ? new Date(e.created_at).toLocaleString()
                        : "—"}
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
