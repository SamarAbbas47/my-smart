import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SessionProvider } from "@/components/session-provider";
import { UserMenu } from "@/components/user-menu";
import { ThemeProvider } from "@/components/ui/themeprovider";
import { ThemeToggle } from "@/components/theme-toggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-noto-urdu",
  subsets: ["arabic"],
  weight: "variable",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Shahmeer Electronics",
    template: "%s | Shahmeer Electronics",
  },
  description:
    "Discover electronics, explore appliance recommendations with SmartElectro AI, and manage orders with Shahmeer Electronics.",
  keywords: [
    "Shahmeer Electronics",
    "Smart Assistant",
    "Inventory Management",
    "Orders and Installments",
    "Electronics Catalog",
  ],
  authors: [{ name: "Shahmeer Electronics" }],
  openGraph: {
    title: "Shahmeer Electronics",
    description:
      "Discover electronics, explore appliance recommendations with SmartElectro AI, and manage orders with Shahmeer Electronics.",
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
  { href: "/#other-services", label: "Other Services" },
  { href: "/catalog", label: "Catalog" },
  { href: "/ai-chart", label: "Chat With AI" },
  { href: "/orders", label: "Orders & Plans" },
  { href: "/#team-services", label: "Team Tools" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoUrdu.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SessionProvider>
            <header className="sticky top-2 z-30 px-3">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border bg-background/95 px-4 py-3 shadow-sm backdrop-blur-md">
                <Link
                  href="/"
                  prefetch={false}
                  className="shrink-0 rounded-xl px-2 py-1 font-semibold tracking-tight transition-colors hover:bg-accent"
                >
                  Shahmeer Electronics
                </Link>
                <nav
                  aria-label="Main Navigation"
                  className="order-3 flex w-full flex-wrap items-center gap-1 border-t pt-2 text-sm text-muted-foreground lg:order-2 lg:ml-auto lg:w-auto lg:border-0 lg:pt-0"
                >
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      className={cn(
                        "rounded-lg px-2.5 py-1.5 transition-colors hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="order-2 ml-auto flex items-center gap-2 lg:order-3 lg:ml-0">
                  <ThemeToggle />
                  <UserMenu />
                </div>
              </div>
            </header>
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
              {children}
            </main>
            <footer className="mt-8 border-t bg-card/40 py-6">
              <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <p>
                  © Shahmeer Electronics. All rights reserved.
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <Link href="/contact" className="transition-colors hover:text-foreground">
                    Contact us
                  </Link>
                  <span>A smarter way to shop for your home.</span>
                </div>
              </div>
            </footer>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}