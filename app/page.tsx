import { AssistantCta } from "@/components/home/assistant-cta";
import { BrandShowcase } from "@/components/home/brand-showcase";
import { ContactSection } from "@/components/home/contact-section";
import { HeroSection } from "@/components/home/hero-section";
import { ServicesSection } from "@/components/home/services-section";
import { ShoppingSteps } from "@/components/home/shopping-steps";
import { TeamToolsSection } from "@/components/home/team-tools-section";

export default function Home() {
  return (
    <div className="home-page space-y-12 pb-8 sm:space-y-16">
      <HeroSection />
      <BrandShowcase />
      <ServicesSection />
      <ShoppingSteps />
      <TeamToolsSection />
      <ContactSection />
      <AssistantCta />
    </div>
  );
}
