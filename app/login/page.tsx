"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  User,
} from "lucide-react";

type Mode = "signin" | "signup";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();

  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(
    params.get("verified")
      ? "Email verified. You can sign in now."
      : params.get("error")
        ? `Verification problem: ${params.get("error")}`
        : null
  );
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    phone: "",
  });

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError(null);
    setMessage(null);
  };

  const doSignIn = async () => {
    setBusy(true);
    setError(null);
    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setBusy(false);

    if (res?.error) {
      setError(
        res.error.includes("Too many")
          ? res.error
          : "Sign-in failed: wrong email/password, or email not verified yet."
      );
      return;
    }
    router.push("/");
    router.refresh();
  };

  const doSignUp = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          phone: form.phone,
        }),
      });
      const body = await res.json();
      setBusy(false);

      if (!res.ok) {
        setError(body.error ?? "Registration failed");
        return;
      }
      setMessage(body.message);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Network error");
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || !form.email || !form.password) return;
    if (mode === "signin") {
      void doSignIn();
    } else {
      void doSignUp();
    }
  };

  const isVerificationError = Boolean(params.get("error")) && message?.startsWith("Verification problem:");

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-5xl items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xl shadow-black/5 lg:grid-cols-12">
        {/* Left Branding Panel (Hidden on small screens, compact header shown on mobile) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:col-span-5 lg:flex">
          {/* Subtle architectural accent */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-black/5">
<ShoppingCart className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-primary-foreground">
                Shahmeer Electronics
              </p>
              <p className="text-xs text-muted-foreground">SmartElectro Assistant</p>
            </div>
          </div>

          <div className="relative z-10 my-10 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold leading-snug tracking-tight text-primary-foreground">
                Precision commerce for modern electronics.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Sign in to place orders, track inventory, and manage store
                reports—all inside one streamlined workspace.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary ring-1 ring-ring">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-foreground">
                    SmartElectro Assistant
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Fast access to product specs, orders, and stock insights.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary ring-1 ring-ring">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-foreground">
                    Verified Account Security
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Email verification and role-based access for customers and staff.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary ring-1 ring-ring">
                  <Store className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-foreground">
                    Open Catalog Browsing
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Guests can explore the full catalog before creating an account.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-border/80 pt-5 text-xs text-muted-foreground">
            © {new Date().getFullYear()} Shahmeer Electronics. All rights reserved.
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          {/* Mobile Brand Header */}
          <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold leading-tight tracking-tight">
                Shahmeer Electronics
              </p>
              <p className="text-xs text-muted-foreground">
                SmartElectro Assistant
              </p>
            </div>
          </div>

          <Card className="border-0 bg-transparent shadow-none">
            <CardHeader className="space-y-4 p-0 pb-6">
              <div className="space-y-1.5 text-center lg:text-left">
                <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {mode === "signin" ? "Welcome back" : "Create your account"}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {mode === "signin"
                    ? "Sign in with your verified email and password to continue."
                    : "You'll start with the customer role. The store owner can promote you to staff later."}
                </CardDescription>
              </div>

              {/* Full-width segmented tab switcher */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid w-full grid-cols-2 rounded-xl border border-border/80 bg-muted/60 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signin"}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    mode === "signin"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => switchMode("signin")}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    mode === "signup"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => switchMode("signup")}
                >
                  Create account
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <form onSubmit={handleSubmit} className="grid gap-4">
                {/* Feedback Alerts */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {message && (
                  <div
                    role="status"
                    className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
                      isVerificationError
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {isVerificationError ? (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{message}</span>
                  </div>
                )}

                {/* Email Field */}
                <div className="grid gap-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email address
                  </Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="h-11 rounded-lg pl-10 transition-colors focus-visible:ring-ring/30"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="grid gap-1.5">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={
                        mode === "signin"
                          ? "Enter your password"
                          : "Create a strong password"
                      }
                      autoComplete={
                        mode === "signin" ? "current-password" : "new-password"
                      }
                      className="h-11 rounded-lg pl-10 pr-10 transition-colors focus-visible:ring-ring/30"
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Additional Sign-up Fields */}
                {mode === "signup" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="fullname" className="text-sm font-medium">
                        Full name
                      </Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="fullname"
                          placeholder="Ali Ahmed"
                          autoComplete="name"
                          className="h-11 rounded-lg pl-10 transition-colors focus-visible:ring-ring/30"
                          value={form.full_name}
                          onChange={(e) =>
                            setForm({ ...form, full_name: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="phone" className="text-sm font-medium">
                        Phone number
                      </Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="0300 1234567"
                          autoComplete="tel"
                          className="h-11 rounded-lg pl-10 transition-colors focus-visible:ring-ring/30"
                          value={form.phone}
                          onChange={(e) =>
                            setForm({ ...form, phone: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Primary Action */}
                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 h-11 w-full rounded-lg bg-primary font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
                  disabled={busy || !form.email || !form.password}
                >
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Please wait…
                    </>
                  ) : mode === "signin" ? (
                    <>
                      Sign in
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>

              {/* Guest Browsing Divider & Link */}
              <div className="mt-6 flex flex-col items-center gap-3">
                <div className="relative flex w-full items-center">
                  <div className="flex-grow border-t border-border/70" />
                  <span className="mx-3 shrink-0 text-xs text-muted-foreground">
                    or
                  </span>
                  <div className="flex-grow border-t border-border/70" />
                </div>

                <Link
                  href="/catalog"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border/80 bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <Store className="h-4 w-4 text-muted-foreground" />
                  Continue browsing as guest
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}