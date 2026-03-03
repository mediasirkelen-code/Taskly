import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/sections/page-hero";
import { CategoryGrid } from "@/components/sections/category-grid";
import { TrustIndicators } from "@/components/sections/trust-indicators";
import { HowItWorksMini } from "@/components/sections/how-it-works-mini";
import { CTASection } from "@/components/sections/cta-section";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

export const metadata = {
  title: "Finn håndverker — Taskly",
  description:
    "Søk blant tusenvis av kvalifiserte håndverkere i hele Norge. Sammenlign priser, les anmeldelser og velg den beste for jobben.",
};

export default function FinnHandverkerPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <PageHero
        title="Finn den rette"
        highlight="håndverkeren"
        description="Søk blant tusenvis av kvalifiserte fagfolk i hele Norge. Sammenlign priser, les anmeldelser og velg den beste for jobben."
      >
        <div className="mt-8 rounded-2xl bg-white p-2 shadow-lg border border-muted">
          <Link
            href="/opprett-jobb"
            className="flex items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <div className="h-12 w-full rounded-xl bg-background pl-10 pr-4 text-sm text-muted-foreground flex items-center">
                Hva trenger du hjelp med?
              </div>
            </div>
            <Button variant="cta" size="lg" className="h-12 rounded-xl px-8" tabIndex={-1}>
              <Search className="size-4" />
              Søk
            </Button>
          </Link>
        </div>
      </PageHero>

      {/* ─── Category Grid ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Utforsk alle kategorier
            </h2>
          </RevealOnScroll>
          <CategoryGrid />
        </div>
      </section>

      {/* ─── Trust Indicators ─── */}
      <TrustIndicators />

      {/* ─── How It Works ─── */}
      <HowItWorksMini />

      {/* ─── Dark CTA ─── */}
      <CTASection
        variant="dark"
        title="Klar til å komme i gang?"
        description="Beskriv jobben du trenger hjelp med og motta anbud fra kvalifiserte håndverkere."
        ctaText="Legg ut jobb gratis"
        ctaHref="/opprett-jobb"
      />
    </>
  );
}
