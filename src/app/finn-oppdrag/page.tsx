import type { Metadata } from "next";
import {
  Target,
  Clock,
  Receipt,
  Eye,
  Star,
  Headphones,
} from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { CTASection } from "@/components/sections/cta-section";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

export const metadata: Metadata = {
  title: "Finn oppdrag — Taskly",
  description:
    "Finn nye oppdrag for bedriften din. Få tilgang til hundrevis av nye prosjekter hver uke og voks med Taskly.",
};

const stats = [
  { value: "500+", label: "Nye jobber per uke" },
  { value: "1 000+", label: "Registrerte bedrifter" },
  { value: "4.8", label: "Snittkarakter" },
  { value: "24t", label: "Gjennomsnittlig responstid" },
];

const steps = [
  {
    number: 1,
    title: "Registrer bedriften",
    description:
      "Opprett en gratis bedriftsprofil med informasjon om tjenestene dere tilbyr og områdene dere dekker.",
  },
  {
    number: 2,
    title: "Motta relevante jobber",
    description:
      "Vi matcher deg med oppdrag som passer din kompetanse og ditt område. Du får varsel med en gang.",
  },
  {
    number: 3,
    title: "Gi tilbud og vinn oppdrag",
    description:
      "Send et konkurransedyktig tilbud direkte til kunden. God kommunikasjon og fair prising vinner.",
  },
];

const benefits = [
  {
    icon: Target,
    title: "Kvalifiserte leads",
    description:
      "Alle forespørsler er verifisert. Du slipper å bruke tid på ukvalifiserte henvendelser.",
  },
  {
    icon: Clock,
    title: "Ingen bindingstid",
    description:
      "Bruk Taskly så lenge du ønsker. Ingen langsiktige kontrakter eller skjulte avgifter.",
  },
  {
    icon: Receipt,
    title: "Enkel fakturering",
    description:
      "Fakturering og betaling håndteres gjennom plattformen. Få betalt raskt og enkelt.",
  },
  {
    icon: Eye,
    title: "Synlig profil",
    description:
      "Vis frem referanser, bilder og anmeldelser. Bygg tillit og tiltrekk flere kunder.",
  },
  {
    icon: Star,
    title: "Kundeanmeldelser",
    description:
      "Samle anmeldelser fra fornøyde kunder som styrker profilen din og gir deg flere oppdrag.",
  },
  {
    icon: Headphones,
    title: "Dedikert support",
    description:
      "Vårt supportteam står klart til å hjelpe deg med alt fra registrering til fakturering.",
  },
];

export default function FinnOppdragPage() {
  return (
    <>
      {/* Hero */}
      <PageHero
        title="Finn nye"
        highlight="oppdrag"
        description="Få tilgang til hundrevis av nye prosjekter hver uke. Registrer bedriften din og start å motta relevante forespørsler."
      />

      {/* Stats bar */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <StaggerChildren className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <StaggerChild
                key={stat.label}
                className="rounded-xl border border-sand-200 bg-sand-50 p-6 text-center"
              >
                <p className="text-3xl font-extrabold text-primary">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* How it works for businesses */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Slik fungerer det for bedrifter
            </h2>
          </RevealOnScroll>
          <StaggerChildren className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <StaggerChild key={step.number} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white text-lg font-bold">
                  {step.number}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Benefits grid */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Fordeler med Taskly
            </h2>
          </RevealOnScroll>
          <StaggerChildren className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <StaggerChild
                key={benefit.title}
                className="rounded-xl border border-sand-200 bg-white p-6"
              >
                <benefit.icon className="h-8 w-8 text-primary" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {benefit.description}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* Pricing placeholder */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Enkel og transparent prising
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Vi jobber med å finne den beste prismodellen for våre
              bedriftskunder. Mer informasjon kommer snart.
            </p>
            <p className="mt-4 text-sm font-medium text-primary">
              Registrering er helt gratis — ingen skjulte kostnader.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* Dark CTA */}
      <CTASection
        variant="dark"
        title="Klar til å vokse?"
        description="Registrer bedriften din i dag og få tilgang til nye oppdrag."
        ctaText="Registrer bedrift gratis"
        ctaHref="/registrer-bedrift"
      />
    </>
  );
}
