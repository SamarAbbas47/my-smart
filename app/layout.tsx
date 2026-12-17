import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SessionProvider } from "@/components/session-provider";
import { UserMenu } from "@/components/user-menu";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Shahmeer Electronics — Smart Assistant",
    template: "%s | Shahmeer Electronics",
  },
  description:
    "Smart inventory, catalog, orders, installment plans, and management console for Shahmeer Electronics.",
  keywords: [
    "Shahmeer Electronics",
    "Smart Assistant",
    "Inventory Management",
    "Orders and Installments",
    "Electronics Catalog",
  ],
  authors: [{ name: "Shahmeer Electronics" }],
  openGraph: {
    title: "Shahmeer Electronics — Smart Assistant",
    description:
      "Smart inventory, catalog, orders, installment plans, and management console for Shahmeer Electronics.",
    siteName: "Shahmeer Electronics",
    type: "website",
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const navItems = [
  { href: "/", label: "Home" },
  { href: "/health", label: "Health" },
   { href: "/ai-chart", label: "Chat With AI" },
  { href: "/catalog", label: "Catalog" },
  { href: "/products-admin", label: "Products Admin" },
  { href: "/inventory", label: "Inventory" },
  { href: "/orders", label: "Orders & Plans" },
  { href: "/audit", label: "Audit" },
  { href: "/spike", label: "API Spike" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <SessionProvider>
          <header className="border-b sticky top-0 z-10 bg-background/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <Link href="/" className="font-semibold tracking-tight">
                Shahmeer Electronics
              </Link>
              <nav
                aria-label="Main Navigation"
                className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-md px-2.5 py-1.5 transition-colors hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="ml-auto">
                <UserMenu />
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t py-4">
            <div className="mx-auto max-w-6xl px-4 text-xs text-muted-foreground">
              Backend test console · Phase I (P1.1) · API base: /api
            </div>
          </footer>
        </SessionProvider>
      </body>
    </html>
  );
}