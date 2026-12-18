import Link from "next/link";
import { Button } from "@/components/ui/button";

const teamTools = [
  { title: "Product management", href: "/products-admin" },
  { title: "Inventory & stock", href: "/inventory" },
  { title: "Order verification", href: "/dashboard/orders" },
  { title: "Audit events", href: "/audit" },
  { title: "System health", href: "/health" },
  { title: "API diagnostics", href: "/spike" },
] as const;

export function TeamToolsSection() {
  return (
    <section
      id="team-services"
      className="scroll-mt-28 rounded-3xl border bg-muted/30 p-5 sm:p-8"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Store team workspace
          </p>
          <h2 className="home-heading-motion mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            The tools behind the experience.
          </h2>
          <p className="mt-2 leading-6 text-muted-foreground">
            Manage products, stock, orders, and store operations from the
            project&apos;s dedicated team pages.
          </p>
        </div>
        <Button asChild variant="outline" className="w-fit rounded-xl">
          <Link href="/login">
            Sign in to your account
          </Link>
        </Button>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teamTools.map((tool, index) => {
          return (
            <Link
              key={tool.href}
              href={tool.href}
              style={{ animationDelay: `${index * 70}ms` }}
              className="service-reveal group flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="text-sm font-medium">{tool.title}</span>
              <span className="text-xs text-muted-foreground">Open</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
