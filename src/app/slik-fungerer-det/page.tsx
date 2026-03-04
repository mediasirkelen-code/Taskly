"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Award,
  MessageSquare,
  ArrowRight,
  Zap,
  Clock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CornerFlag } from "@/components/ui/corner-flag";
import { cn } from "@/lib/utils";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

/* ────────────────────── Data ────────────────────── */

const consumerSteps = [
  {
    number: "01",
    title: "Beskriv jobben din",
    description:
      "Fortell oss hva du trenger hjelp med. Jo mer detaljer du gir — som omfang, tidsramme og beliggenhet — desto bedre anbud får du tilbake. Det tar bare noen minutter.",
    tags: ["Velg kategori", "Beskriv detaljer", "Legg til bilder og budsjett"],
    accent: "default" as const,
  },
  {
    number: "02",
    title: "Motta anbud fra fagfolk",
    description:
      "Lene deg tilbake mens kvalifiserte håndverkere i ditt område konkurrerer om jobben din. Du får vanligvis 2–5 tilbud innen kort tid.",
    tags: ["Verifiserte fagfolk", "Sammenlign priser", "Les anmeldelser"],
    accent: "gradient-bar" as const,
  },
  {
    number: "03",
    title: "Sammenlign og velg",
    description:
      "Se gjennom profiler, les anmeldelser fra tidligere kunder, og sammenlign priser. Du har full oversikt og velger selv hvem som passer best for jobben.",
    tags: ["Se profiler", "Kommuniser direkte", "Ingen forpliktelser"],
    accent: "highlighted" as const,
  },
  {
    number: "04",
    title: "Jobben utføres",
    description:
      "Håndverkeren utfører jobben som avtalt. Du kan kommunisere direkte gjennom plattformen, og vi står klar med kvalitetsgaranti hvis noe ikke er som det skal.",
    tags: ["Følg fremgang", "Betal trygt", "Gi anmeldelse"],
    accent: "corner-flag" as const,
  },
];

const businessSteps = [
  {
    number: "1",
    title: "Registrer bedriften",
    description:
      "Opprett en gratis bedriftsprofil. Legg til tjenester, kompetanseområder og tidligere prosjekter for å bygge tillit.",
  },
  {
    number: "2",
    title: "Motta relevante oppdrag",
    description:
      "Få varsler om nye jobber som matcher dine ferdigheter og ditt område. De riktige oppdragene kommer til deg.",
  },
  {
    number: "3",
    title: "Gi anbud og vinn jobber",
    description:
      "Send konkurransedyktige anbud på jobbene du ønsker. Vis frem din kompetanse og bygg opp gode anmeldelser over tid.",
  },
];

const trustFeatures = [
  {
    icon: ShieldCheck,
    title: "Verifiserte fagfolk",
    description:
      "Alle fagfolk gjennomgår en verifiseringsprosess. Vi kontrollerer dokumentasjon, forsikring og referanser.",
  },
  {
    icon: Award,
    title: "Kvalitetsgaranti",
    description:
      "Vi står bak kvaliteten på arbeidet som utføres. Hvis noe ikke er som avtalt, hjelper vi deg med å løse saken.",
  },
  {
    icon: MessageSquare,
    title: "Direkte kommunikasjon",
    description:
      "Send meldinger direkte til håndverkeren gjennom plattformen. Still spørsmål og avklar detaljer på ett sted.",
  },
];

const faqItems = [
  {
    question: "Er det gratis å bruke Taskly?",
    answer:
      "Ja, det er helt gratis å legge ut en jobb og motta anbud på Taskly. Du betaler ingenting før du har valgt en håndverker og jobben er i gang. For fagfolk er det også gratis å registrere seg og motta oppdrag.",
  },
  {
    question: "Hvor lang tid tar det å få anbud?",
    answer:
      "De fleste jobber mottar sine første anbud innen 24 timer. Avhengig av jobtype og beliggenhet kan du forvente mellom 2 og 5 anbud totalt.",
  },
  {
    question: "Hvordan vet jeg at håndverkeren er pålitelig?",
    answer:
      "Alle fagfolk på Taskly gjennomgår en verifiseringsprosess. Du kan lese anmeldelser fra tidligere kunder, se vurderinger og sjekke at de har gyldige godkjenninger og forsikringer.",
  },
  {
    question: "Hva skjer hvis jeg ikke er fornøyd med arbeidet?",
    answer:
      "Vi tar kvalitet på alvor. Hvis arbeidet ikke er utført som avtalt, hjelper vi deg med å løse saken. Vår kundeservice er tilgjengelig for å megle og sikre et godt resultat.",
  },
  {
    question: "Hvordan fungerer betaling?",
    answer:
      "Betaling avtales direkte mellom deg og håndverkeren. Taskly tilbyr sikre betalingsløsninger slik at både kunde og fagperson er beskyttet gjennom hele prosessen.",
  },
  {
    question: "Kan jeg avbryte etter å ha lagt ut en jobb?",
    answer:
      "Ja, du kan når som helst avbryte eller slette en jobb du har lagt ut, så lenge du ikke har akseptert et anbud. Det er ingen forpliktelser før du aktivt velger en håndverker.",
  },
];

/* ────────────────────── Components ────────────────────── */

function StepCard({
  step,
}: {
  step: (typeof consumerSteps)[number];
}) {
  const isHighlighted = step.accent === "highlighted";
  const hasGradientBar = step.accent === "gradient-bar";
  const hasCornerFlag = step.accent === "corner-flag";

  return (
    <div
      className={cn(
        "flex-1 bg-white rounded-[14px] overflow-hidden relative",
        isHighlighted
          ? "border-2 border-coral-600 shadow-md shadow-coral-600/10"
          : "border border-sandstone"
      )}
    >
      {/* Gradient top bar accent */}
      {hasGradientBar && (
        <div className="h-1 bg-gradient-to-r from-navy-600 to-coral-500" />
      )}

      {/* Corner flag accent */}
      {hasCornerFlag && <CornerFlag />}

      <div className="p-6 md:p-8">
        {/* Watermark number — desktop only */}
        <span className="absolute top-3 right-6 font-heading font-extrabold text-[5.5rem] leading-none text-navy-50/60 select-none pointer-events-none hidden md:block">
          {step.number}
        </span>

        {/* Mobile step label */}
        <div className="md:hidden mb-4">
          <span className="bg-navy-100 text-navy-700 rounded-full px-3 py-1 text-xs font-bold">
            Steg {parseInt(step.number)}
          </span>
        </div>

        {/* Highlighted badge */}
        {isHighlighted && (
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 bg-coral-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
              <Sparkles className="size-3" />
              Viktigste steget
            </span>
          </div>
        )}

        <div className="relative z-10">
          <h3 className="font-heading font-bold text-xl md:text-2xl text-ink mb-3">
            {step.title}
          </h3>
          <p className="text-dim leading-relaxed mb-6 max-w-lg">
            {step.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {step.tags.map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold",
                  isHighlighted
                    ? "bg-coral-50 text-coral-700"
                    : "bg-navy-50 text-navy-600"
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────── Page ────────────────────── */

export default function SlikFungererDetPage() {
  return (
    <>
      {/* ━━━ Hero ━━━ */}
      <section className="bg-navy-950 pt-20 pb-24 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 left-1/4 w-[600px] h-[600px] bg-navy-800/40 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-coral-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <p className="text-xs font-bold text-coral-500 mb-4 uppercase tracking-widest">
              Slik fungerer det
            </p>
            <h1 className="font-heading text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl leading-tight mb-6">
              Fra idé til ferdig prosjekt
              <br className="hidden sm:block" />
              <span className="text-coral-500">— enkelt og trygt</span>
            </h1>
            <p className="text-navy-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
              Taskly kobler deg med kvalifiserte fagfolk i ditt område. Beskriv
              jobben, motta anbud, og velg den beste — alt på ett sted.
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap justify-center gap-3">
              <span className="inline-flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm rounded-full px-4 py-2 text-sm text-navy-200">
                <CheckCircle2 className="size-4 text-coral-500" />
                Gratis å bruke
              </span>
              <span className="inline-flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm rounded-full px-4 py-2 text-sm text-navy-200">
                <ShieldCheck className="size-4 text-coral-500" />
                Verifiserte fagfolk
              </span>
              <span className="inline-flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm rounded-full px-4 py-2 text-sm text-navy-200">
                <Clock className="size-4 text-coral-500" />
                Anbud innen 24 timer
              </span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ━━━ Consumer Steps — Vertical Timeline ━━━ */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-cream">
        <div className="max-w-4xl mx-auto">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-xs font-bold text-navy-400 mb-3 uppercase tracking-widest">
              For forbrukere
            </p>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-ink mb-4">
              Fire steg til ferdig jobb
            </h2>
            <p className="text-dim text-lg max-w-xl mx-auto">
              Fra første tanke til ferdig resultat — vi tar deg gjennom hele
              prosessen
            </p>
          </RevealOnScroll>

          {/* Timeline container */}
          <div className="relative">
            {/* Vertical connecting line */}
            <div className="absolute left-8 top-8 bottom-8 w-px bg-sandstone hidden md:block" />

            <StaggerChildren className="space-y-8 md:space-y-10">
              {consumerSteps.map((step) => (
                <React.Fragment key={step.number}>
                  <StaggerChild className="flex gap-6 md:gap-8">
                    {/* Timeline circle — desktop */}
                    <div className="hidden md:flex w-16 h-16 rounded-full bg-gradient-to-br from-navy-600 to-navy-800 items-center justify-center shrink-0 shadow-lg shadow-navy-600/20 ring-4 ring-cream relative z-10">
                      <span className="font-heading font-extrabold text-lg text-white">
                        {step.number}
                      </span>
                    </div>
                    <StepCard step={step} />
                  </StaggerChild>

                  {/* Data callout banner — after step 2 */}
                  {step.number === "02" && (
                    <StaggerChild className="md:ml-24">
                      <div className="bg-navy-950 text-navy-100 rounded-[10px] px-5 py-4 flex items-center gap-3 text-sm font-medium">
                        <span className="w-8 h-8 rounded-full bg-coral-600 text-white flex items-center justify-center shrink-0">
                          <Zap className="size-4" />
                        </span>
                        De fleste kunder mottar 2–5 anbud innen 24 timer
                      </div>
                    </StaggerChild>
                  )}
                </React.Fragment>
              ))}
            </StaggerChildren>
          </div>
        </div>
      </section>

      {/* ━━━ Consumer CTA ━━━ */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <RevealOnScroll>
            <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl mb-4">
              Klar til å legge ut en jobb?
            </h2>
            <p className="text-dim mb-8 max-w-md mx-auto">
              Det er gratis å legge ut en jobb og motta anbud fra kvalifiserte
              fagfolk.
            </p>
            <Button variant="cta" size="lg" asChild>
              <Link
                href="/opprett-jobb"
                className="inline-flex items-center gap-2"
              >
                Legg ut jobb gratis
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ━━━ Business Flow — Dark Section ━━━ */}
      <section className="py-24 px-4 sm:px-6 bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-1/3 w-96 h-96 bg-navy-800/40 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-coral-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto relative z-10">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-xs font-bold text-coral-500 mb-3 uppercase tracking-widest">
              For fagfolk og bedrifter
            </p>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl mb-4">
              Slik får du nye oppdrag
            </h2>
            <p className="text-navy-300 max-w-xl mx-auto">
              Tre enkle steg for å komme i gang og vinne jobber
            </p>
          </RevealOnScroll>

          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            {businessSteps.map((step) => (
              <StaggerChild key={step.number}>
                <div className="bg-navy-800 rounded-[14px] border border-navy-700 overflow-hidden h-full flex flex-col">
                  {/* Coral gradient top bar */}
                  <div className="h-1 bg-gradient-to-r from-coral-600 to-coral-500" />
                  <div className="p-8 flex flex-col flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-coral-600 to-coral-500 flex items-center justify-center mb-6 shadow-lg shadow-coral-600/20">
                      <span className="font-heading font-bold text-white">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-lg text-white mb-3">
                      {step.title}
                    </h3>
                    <p className="text-navy-300 text-sm leading-relaxed flex-1">
                      {step.description}
                    </p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <RevealOnScroll className="text-center mt-12">
            <Button variant="cta" size="lg" asChild>
              <Link
                href="/registrer-bedrift"
                className="inline-flex items-center gap-2"
              >
                Registrer bedrift gratis
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ━━━ Trust Section ━━━ */}
      <section className="py-20 md:py-24 px-4 sm:px-6 bg-cream">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-ink mb-4">
              Derfor velger folk Taskly
            </h2>
            <p className="text-dim text-lg max-w-xl mx-auto">
              Trygghet i hvert steg av prosessen
            </p>
          </RevealOnScroll>
          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            {trustFeatures.map((feature) => (
              <StaggerChild key={feature.title}>
                <div className="bg-white rounded-[14px] border border-sandstone overflow-hidden flex group hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10 transition-all duration-300 h-full">
                  <div className="w-14 shrink-0 bg-navy-600 flex items-center justify-center">
                    <feature.icon className="size-5 text-white" />
                  </div>
                  <div className="p-6 flex-1">
                    <h3 className="font-heading font-bold text-lg text-ink mb-2 group-hover:text-coral-700 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-dim text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ━━━ FAQ ━━━ */}
      <section className="py-20 md:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-ink mb-4">
              Ofte stilte spørsmål
            </h2>
            <p className="text-dim text-lg">
              Alt du lurer på om Taskly, samlet på ett sted
            </p>
          </RevealOnScroll>
          <RevealOnScroll>
            <div className="space-y-4">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-[14px] border border-edge bg-white overflow-hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-5 text-base font-semibold text-ink transition-colors hover:text-navy-600 [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span className="ml-4 shrink-0 text-dim transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-5 text-sm leading-relaxed text-dim">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ━━━ Final CTA ━━━ */}
      <section className="py-24 px-4 sm:px-6 bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-navy-800/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-coral-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <h2 className="font-heading font-bold text-3xl md:text-4xl lg:text-5xl text-white mb-5 leading-tight">
              Klar for å prøve?
            </h2>
            <p className="text-navy-300 text-lg md:text-xl leading-relaxed mb-10 max-w-xl mx-auto">
              Bli med tusenvis av fornøyde kunder og fagfolk som allerede bruker
              Taskly for enklere håndverkerarbeid.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="cta" size="lg" asChild>
                <Link
                  href="/opprett-jobb"
                  className="inline-flex items-center gap-2"
                >
                  Legg ut jobb gratis
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="border-white/20 text-white hover:bg-white/10"
              >
                <Link href="/registrer-bedrift">Registrer bedrift</Link>
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
