import Link from "next/link";
import { ContactActions } from "@/components/contact-actions";

export function ContactSection() {
  return (
    <section className="flex flex-col gap-5 rounded-3xl border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div className="max-w-xl">
        <p className="text-sm font-medium text-muted-foreground">
          Need a hand?
        </p>
        <h2 className="home-heading-motion mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
          Talk to Samar Abbas.
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Call or message us for help with products, orders, or store services.
        </p>
        <Link
          href="/contact"
          className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Visit contact page
        </Link>
      </div>
      <ContactActions />
    </section>
  );
}
