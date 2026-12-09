"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "signin" | "signup";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();

  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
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

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {mode === "signin" ? "Sign in" : "Create account"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Guests can browse the catalog; signing in is required to place
          orders, manage stock or see reports.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-1 rounded-md border p-1 text-sm w-fit">
            <button
              className={`rounded px-3 py-1 transition-colors ${
                mode === "signin" ? "bg-primary text-primary-foreground" : ""
              }`}
              onClick={() => setMode("signin")}
            >
              Sign in
            </button>
            <button
              className={`rounded px-3 py-1 transition-colors ${
                mode === "signup" ? "bg-primary text-primary-foreground" : ""
              }`}
              onClick={() => setMode("signup")}
            >
              Sign up
            </button>
          </div>
          <CardDescription>
            {mode === "signin"
              ? "Email + password. Email must be verified first."
              : "You get the customer role. The store owner can promote you to staff later."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {mode === "signup" && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="fullname">Full name</Label>
                <Input
                  id="fullname"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </>
          )}
          <Button
            onClick={mode === "signin" ? doSignIn : doSignUp}
            disabled={busy || !form.email || !form.password}
          >
            {busy
              ? "Please wait…"
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {message && (
            <p className="text-sm text-muted-foreground">{message}</p>
          )}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        <Link href="/catalog" className="underline underline-offset-2">
          Continue browsing as guest
        </Link>
      </p>
    </div>
  );
}
