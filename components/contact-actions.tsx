import { Button } from "@/components/ui/button";

export function ContactActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild className="rounded-xl">
        <a href="tel:+923474254046">Call Samar Abbas</a>
      </Button>
      <Button asChild variant="outline" className="rounded-xl">
        <a
          href="https://wa.me/923474254046"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </Button>
    </div>
  );
}
