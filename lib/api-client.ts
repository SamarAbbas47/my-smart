"use client";

/** Minimal JSON fetch helper for the test console pages. */
export async function api<T = unknown>(
  path: string,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  try {
    const res = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      /* no body */
    }

    if (!res.ok) {
      const message =
        (body as { error?: string } | null)?.error ??
        `Request failed with status ${res.status}`;
      return { ok: false, status: res.status, error: message };
    }

    return { ok: true, data: body as T };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export function formatPkr(value: unknown): string {
  const n = Number(value ?? 0);
  return `PKR ${n.toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
}

export function unauthorizedHint(status: number): string | null {
  if (status === 401)
    return "Not signed in — guests can only browse. Sign in (verified email required) to use this endpoint.";
  if (status === 403)
    return "Signed in, but this role is not allowed (owner/sales_staff needed).";
  return null;
}
