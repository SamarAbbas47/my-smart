"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="text-xs text-muted-foreground">…</span>;
  }

  if (status === "unauthenticated" || !session?.user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Guest</span>
        <Button asChild size="sm" variant="outline">
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">
        {session.user.name ?? session.user.email}
      </span>
      <Badge variant="secondary">{session.user.role}</Badge>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        Sign out
      </Button>
    </div>
  );
}
