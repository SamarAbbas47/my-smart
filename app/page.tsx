"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  ClipboardCheck,
  FileSearch,
  LayoutGrid,
  MessageSquareText,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Store,
  Sun,
  Warehouse,
  Zap,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeProvider } from "@/components/ui/themeprovider";

type AuthLevel = "public" | "staff" | "owner" | "mixed";

interface ConsolePage {
  href: string;
  title: string;
  desc: string;
  endpoint: string;
  auth: AuthLevel;
  icon: React.ComponentType<{ className?: string }>;
}

const pages: ConsolePage[] = [
  {
    href: "/health",
    title: "Health",
    desc: "GET /api/health — DB ping, latency, ORM check. No auth needed.",
    endpoint: "/api/health",
    auth: "public",
    icon: Activity,
  },
  {
    href: "/ai-chart",
    title: "AI Assistant Chat",
    desc: "POST /api/chat — SmartElectro AI assistant & live chat diagnostics. No auth needed.",
    endpoint: "/api/chat",
    auth: "public",
    icon: MessageSquareText,
  },
  {
    href: "/catalog",
    title: "Catalog",
    desc: "GET /api/catalog — categories, brands, products with search and filters.",
    endpoint: "/api/catalog",
    auth: "public",
    icon: Store,
  },
  {
    href: "/products-admin",
    title: "Products Admin",
    desc: "GET/POST /api/products — owner-only product and variant CRUD.",
    endpoint: "/api/products",
    auth: "owner",
    icon: Boxes,
  },
  {
    href: "/inventory",
    title: "Inventory",
    desc: "GET/POST /api/inventory — stock levels (physical − reserved), movements, low-stock.",
    endpoint: "/api/inventory",
    auth: "staff",
    icon: Warehouse,
  },
  {
    href: "/orders",
    title: "Orders & Plans",
    desc: "GET/POST /api/store — store policies, orders, installment plans (phone-scoped for customers).",
    endpoint: "/api/store",
    auth: "mixed",
    icon: ShoppingBag,
  },
  {
    href: "/dashboard/orders",
    title: "Staff Order Verification",
    desc: "GET/PATCH /api/store — staff & owner live order notifications, verification, and status updates.",
    endpoint: "/api/store",
    auth: "staff",
    icon: ClipboardCheck,
  },
  {
    href: "/audit",
    title: "Audit Events",
    desc: "GET /api/audit-events — action log with entity filters.",
    endpoint: "/api/audit-events",
    auth: "staff",
    icon: FileSearch,
  },
  {
    href: "/spike",
    title: "API Spike",
    desc: "GET /api/api-spike — counts and query duration metrics.",
    endpoint: "/api/api-spike",
    auth: "staff",
    icon: Zap,
  },
];

const authBadgeStyles: Record<AuthLevel, string> = {
  public:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  staff:
    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
  owner:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  mixed:
    "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400",
};

const filterOptions: { value: "all" | AuthLevel; label: string }[] = [
  { value: "all", label: "All Modules" },
  { value: "public", label: "Public" },
  { value: "staff", label: "Staff" },
  { value: "owner", label: "Owner" },
  { value: "mixed", label: "Mixed" },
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
      <Button
        variant="outline"
        size="icon"
        aria-label="Toggle theme"
        disabled
        className="h-9 w-9 shrink-0 rounded-xl"
      >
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
      className="h-9 w-9 shrink-0 rounded-xl transition-colors hover:bg-accent"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function HomeContent() {
  const [activeFilter, setActiveFilter] = useState<"all" | AuthLevel>("all");

  const filteredPages = useMemo(() => {
    if (activeFilter === "all") return pages;
    return pages.filter((p) => p.auth === activeFilter);
  }, [activeFilter]);

  const counts = useMemo(() => {
    return {
      total: pages.length,
      public: pages.filter((p) => p.auth === "public").length,
      protected: pages.filter((p) => p.auth !== "public").length,
    };
  }, []);

  return (
    <div className="flex flex-col gap-6 pb-10 sm:gap-8">
      {/* Hero Header */}
      <section className="rounded-2xl border bg-card p-5 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-2.5">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>SmartElectro Assistant • Shahmeer Electronics</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Backend Test Console
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Central workspace wired to your Next.js API routes — catalog,
              products, inventory, orders &amp; installments, audit logs, and
              health checks. Role-protected pages will return the API&apos;s own
              401/403 response until a session exists.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start">
            <ThemeToggle />
          </div>
        </div>

        {/* Quick Stats & Role Filter Bar */}
        <div className="mt-6 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              <strong className="font-semibold text-foreground">
                {counts.total}
              </strong>{" "}
              Total Routes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <strong className="font-semibold text-foreground">
                {counts.public}
              </strong>{" "}
              Public
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
              <strong className="font-semibold text-foreground">
                {counts.protected}
              </strong>{" "}
              Role-Protected
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {filterOptions.map((opt) => {
              const isActive = activeFilter === opt.value;
              return (
                <Button
                  key={opt.value}
                  type="button"
                  size="sm"
                  variant={isActive ? "default" : "outline"}
                  onClick={() => setActiveFilter(opt.value)}
                  className="h-8 rounded-lg px-3 text-xs font-medium transition-all"
                >
                  {opt.label}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPages.map((p) => {
          const Icon = p.icon;
          return (
            <Link
              key={p.href}
              href={p.href}
              className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Card className="flex h-full flex-col justify-between rounded-2xl border bg-card py-5 shadow-2xs transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-sm">
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-muted/50 text-primary transition-colors group-hover:border-primary/20 group-hover:bg-primary/10">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge
                      variant="outline"
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${authBadgeStyles[p.auth]}`}
                    >
                      {p.auth}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <CardTitle className="flex items-center justify-between gap-2 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                      <span>{p.title}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </CardTitle>
                    <CardDescription className="text-xs leading-relaxed sm:text-sm">
                      {p.desc}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="pt-2">
                  <div className="flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground">
                    <span className="truncate">{p.endpoint}</span>
                    <span className="ml-2 shrink-0 text-[10px] font-sans font-medium uppercase tracking-wider text-foreground/70">
                      Open
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </section>
    </div>
  );
}