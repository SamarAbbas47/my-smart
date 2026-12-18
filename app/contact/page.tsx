import type { Metadata } from "next";
import { ContactActions } from "@/components/contact-actions";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Samar Abbas at Shahmeer Electronics for product, order, and store-service help.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-3xl border bg-card p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          We&apos;re here to help
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Contact us
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
          Get in touch about products, orders, or any of our store services.
          We&apos;ll be happy to help you find the right next step.
        </p>

        <div className="mt-8 rounded-2xl border bg-muted/30 p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Contact person</p>
          <h2 className="mt-1 text-xl font-semibold">Samar Abbas</h2>
          <a
            className="mt-2 inline-block text-base font-medium text-primary underline-offset-4 hover:underline"
            href="tel:+923474254046"
          >
            +92 347 425 4046
          </a>
          <div className="mt-5">
            <ContactActions />
          </div>
        </div>
      </section>
    </div>
  );
}
