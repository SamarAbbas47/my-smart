import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const services = [
  {
    number: "01",
    title: "Explore the catalog",
    description:
      "Browse appliances by category and brand, compare product details, and find the right fit for your home.",
    href: "/catalog",
    action: "Browse products",
  },
  {
    number: "02",
    title: "Shop with SmartElectro AI",
    description:
      "Tell our assistant what you need, get Haier appliance suggestions, and continue to checkout from chat.",
    href: "/ai-chart",
    action: "Ask the AI assistant",
  },
  {
    number: "03",
    title: "Orders & installment plans",
    description:
      "Place an order and review available store policies and installment-plan information in one place.",
    href: "/orders",
    action: "View orders & plans",
  },
] as const;

export function ServicesSection() {
  return (
    <section id="other-services" className="scroll-mt-28">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Other services
          </p>
          <h2 className="home-heading-motion mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            More ways to shop with us.
          </h2>
          <p className="mt-2 leading-6 text-muted-foreground">
            Start with the service that suits you — from product discovery to
            order and plan information.
          </p>
        </div>
        <Link
          href="/catalog"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-primary transition-colors hover:opacity-75"
        >
          See all products
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {services.map((service, index) => {
          return (
            <Link
              key={service.href}
              href={service.href}
              style={{ animationDelay: `${index * 100}ms` }}
              className="service-reveal group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Card className="flex h-full flex-col rounded-2xl border-border/70 shadow-xs transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md">
                <CardHeader className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">
                      SERVICE
                    </span>
                    <span className="text-xs font-medium tracking-widest text-muted-foreground">
                      {service.number}
                    </span>
                  </div>
                  <CardTitle className="text-base">{service.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col pt-0">
                  <p className="flex-1 text-sm leading-6 text-muted-foreground">
                    {service.description}
                  </p>
                  <span className="mt-5 inline-block text-sm font-medium text-primary">
                    {service.action}
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
