const steps = [
  {
    number: "01",
    title: "Explore",
    description:
      "Browse product categories, brands, specifications, and warranty details.",
  },
  {
    number: "02",
    title: "Ask",
    description:
      "Describe what you need in chat and get appliance recommendations.",
  },
  {
    number: "03",
    title: "Continue",
    description:
      "Choose a product to continue to checkout, then review your order details.",
  },
] as const;

export function ShoppingSteps() {
  return (
    <section aria-labelledby="shopping-steps-heading">
      <div className="mb-7 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          A simple way to get started
        </p>
        <h2
          id="shopping-steps-heading"
          className="home-heading-motion mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          From first question to the next step.
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.number}
            style={{ animationDelay: `${index * 100}ms` }}
            className="service-reveal rounded-2xl border bg-card p-5 shadow-xs sm:p-6"
          >
            <span className="text-xs font-semibold tracking-[0.16em] text-muted-foreground">
              STEP {step.number}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {step.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
