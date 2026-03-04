"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useQueryState } from "nuqs";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";
import { PricingToggle } from "@/components/pricing/pricing-toggle";
import { PricingCard } from "@/components/pricing/pricing-card";
import { ComparisonTable } from "@/components/pricing/comparison-table";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import { FoundingBanner } from "@/components/pricing/founding-banner";
import { tiers, features, type BillingInterval } from "@/data/pricing";

export function PriserContent() {
  const [interval] = useQueryState("intervall", {
    defaultValue: "monthly" as BillingInterval,
    parse: (v) => (v === "yearly" ? "yearly" : "monthly") as BillingInterval,
  });

  return (
    <>
      {/* ─── Hero ─── */}
      <section className="pt-16 pb-4 px-4 sm:px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <RevealOnScroll>
            <p className="text-sm font-semibold text-primary mb-3">Priser</p>
            <h1 className="font-heading font-extrabold text-4xl md:text-5xl lg:text-6xl text-foreground mb-6 leading-tight">
              Transparente priser for fagfolk
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10">
              Ingen skjulte kostnader. Ingen klipp. Fast pris du kan planlegge
              etter.
            </p>
            <PricingToggle />
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Tier Cards ─── */}
      <section className="py-12 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <StaggerChildren className="grid md:grid-cols-3 gap-8 items-start">
            {tiers.map((tier) => (
              <StaggerChild key={tier.id}>
                <PricingCard
                  tier={tier}
                  features={features}
                  interval={interval}
                />
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Comparison Table ─── */}
      <section className="py-16 px-4 sm:px-6 bg-secondary">
        <div className="max-w-5xl mx-auto">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
              Sammenlign planer
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Se alle funksjonene side om side og finn planen som passer for din
              bedrift.
            </p>
          </RevealOnScroll>
          <RevealOnScroll>
            <div className="bg-white rounded-2xl border border-muted p-6 md:p-8">
              <ComparisonTable />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Founding Banner ─── */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <RevealOnScroll>
            <FoundingBanner />
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-16 px-4 sm:px-6 bg-secondary">
        <div className="max-w-3xl mx-auto">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
              Vanlige spørsmål
            </h2>
          </RevealOnScroll>
          <RevealOnScroll>
            <PricingFaq />
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 px-4 sm:px-6 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-slate-800/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-plum-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <h2 className="font-heading font-bold text-3xl md:text-5xl text-white mb-6 leading-tight">
              Klar til å vokse?
            </h2>
            <p className="text-white/60 text-lg mb-10 max-w-xl mx-auto">
              Start gratis og oppgrader når du er klar. Ingen bindingstid,
              ingen risiko.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="cta" size="lg" asChild>
                <Link
                  href="/registrer-bedrift"
                  className="inline-flex items-center gap-2"
                >
                  Kom i gang gratis
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="border-white/20 text-white hover:bg-white/10"
              >
                <Link href="/kontakt">Kontakt oss</Link>
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
