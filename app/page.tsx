"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeProvider } from "@/components/ui/themeprovider";

const pages = [
  {
    href: "/health",
    title: "Health",
    desc: "GET /api/health — DB ping, latency, ORM check. No auth needed.",
    auth: "public",
  },
  {
    href: "/ai-chart",
    title: "chat with ai ",
    desc: "POST/api/chat — DB ping, latency, ORM check. No auth needed.",
    auth: "public",
  },
  {
    href: "/catalog",
    title: "Catalog",
    desc: "GET /api/catalog — categories, brands, products with search and filters.",
    auth: "public",
  },
  {
    href: "/products-admin",
    title: "Products Admin",
    desc: "GET/POST /api/products — owner-only product and variant CRUD.",
    auth: "owner",
  },
  {
    href: "/inventory",
    title: "Inventory",
    desc: "GET/POST /api/inventory — stock levels (physical − reserved), movements, low-stock.",
    auth: "staff",
  },
  {
    href: "/orders",
    title: "Orders & Plans",
    desc: "GET/POST /api/store — store policies, orders, installment plans (phone-scoped for customers).",
    auth: "mixed",
  },
  {
    href: "/dashboard/orders",
    title: "Staff Order Verification",
    desc: "GET/PATCH /api/store — staff & owner live order notifications, verification, and status updates.",
    auth: "staff",
  },
  {
    href: "/audit",
    title: "Audit Events",
    desc: "GET /api/audit-events — action log with entity filters.",
    auth: "staff",
  },
  {
    href: "/spike",
    title: "API Spike",
    desc: "GET /api/api-spike — counts and query duration metrics.",
    auth: "staff",
  },
];

export default function Home() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <HomeContent />
    </ThemeProvider>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" aria-label="Toggle theme" disabled>
        <Sun className="h-4 w-4" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function HomeContent() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Backend Test Console
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Simple shadcn/ui pages wired to the existing Next.js API routes —
            catalog, products, inventory, orders/installments, audit and health.
            Pages that need a role will show the API&apos;s own 401/403 response
            until a session exists.
          </p>
        </div>
        <ThemeToggle />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <Link key={p.href} href={p.href} className="group">
            <Card className="gap-3 py-4 transition-colors group-hover:bg-accent/40">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{p.title}</CardTitle>
                  <Badge variant={p.auth === "public" ? "secondary" : "outline"}>
                    {p.auth}
                  </Badge>
                </div>
                <CardDescription>{p.desc}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}