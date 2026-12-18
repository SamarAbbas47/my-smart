import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AssistantCta() {
  return (
    <section className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="max-w-xl">
        <p className="text-sm font-medium text-muted-foreground">
          Not sure where to start?
        </p>
        <h2 className="home-heading-motion mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
          Tell us what you&apos;re looking for.
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Chat with SmartElectro AI and explore appliance recommendations.
        </p>
      </div>
      <Button asChild className="w-fit shrink-0 rounded-xl">
        <Link href="/ai-chart">Start a conversation</Link>
      </Button>
    </section>
  );
}
