import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="grid overflow-hidden rounded-3xl border bg-card shadow-sm md:grid-cols-2">
      <div className="flex flex-col items-start justify-center p-6 sm:p-9 lg:p-12">
        <Badge variant="secondary" className="mb-5 rounded-full px-3 py-1.5">
          Shahmeer Electronics · SmartElectro
        </Badge>
        <h1 className="home-heading-motion max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          Your next home upgrade, made simpler.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
          Explore appliances, get help finding the right fit, and manage your
          shopping journey — all in one place.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/catalog">
              Explore catalog
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="rounded-xl">
            <Link href="/ai-chart">
              Chat with AI
            </Link>
          </Button>
        </div>
        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
            Product details at a glance
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
            Friendly AI shopping help
          </span>
        </div>
      </div>
      <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-muted/40 p-5 sm:min-h-80 sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-5 rounded-3xl border border-border/70"
        />
        <Image
          src="/home-appliances.svg"
          alt="Illustration of modern home appliances"
          width={560}
          height={420}
          priority
          className="home-appliance-image relative z-10 h-auto w-full max-w-lg"
        />
        <div className="absolute bottom-5 left-5 z-20 rounded-2xl border bg-card/95 p-3 shadow-sm backdrop-blur sm:bottom-8 sm:left-8">
          <p className="text-xs font-semibold">SmartElectro assistant</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Find your next favorite
          </p>
        </div>
      </div>
    </section>
  );
}
