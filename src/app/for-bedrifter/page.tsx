"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Users,
  Star,
  TrendingUp,
  BarChart3,
  Calendar,
  MessageSquare,
  ShieldCheck,
  Check,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";
import { AnimatedCounter } from "@/components/animations/AnimatedCounter";

const benefits = [
  {
    icon: Users,
    title: "Kvalifiserte henvendelser",
    text: "Motta forespørsler kun fra kunder som trenger dine tjenester i ditt område. Ingen irrelevant trafikk.",
  },
  {
    icon: TrendingUp,
    title: "Bygg omdømme",
    text: "Verifiserte anmeldelser og rating bygger tillit. Gode håndverkere får flere henvendelser over tid.",
  },
  {
    icon: BarChart3,
    title: "Full statistikk",
    text: "Se tilbud, konvertering, inntekt og kundeinnsikt i et oversiktlig dashboard — alt på ett sted.",
  },
  {
    icon: Calendar,
    title: "Kapasitetsstyring",
    text: "Oppdater kapasiteten din i sanntid. Kunder ser ledig kapasitet direkte, og du unngår overbooking.",
  },
  {
    icon: MessageSquare,
    title: "Direkte meldinger",
    text: "Kommuniser med kundene dine via plattformens meldingssystem. Alt loggført og enkelt å følge opp.",
  },
  {
    icon: ShieldCheck,
    title: "Verifisert bedrift",
    text: "Bli verifisert med merket som viser at du er kontrollert og godkjent. Økt synlighet og tillit.",
  },
];

const testimonials = [
  {
    quote:
      "Taskly har vært en game-changer for oss. Vi får jevnlig nye oppdrag uten å måtte bruke tid på markedsføring.",
    name: "Lars Hansen",
    company: "Hansen Bygg AS",
    initials: "LH",
    color: "bg-navy-600",
  },
  {
    quote:
      "Enkel plattform å bruke, og kundene er seriøse. Vi har doblet kundebasen vår på bare seks måneder.",
    name: "Ingrid Solberg",
    company: "Solberg Rørlegger",
    initials: "IS",
    color: "bg-coral-600",
  },
  {
    quote:
      "Anmeldelsene vi har fått gjennom Taskly gir oss troverdighet og hjelper nye kunder å velge oss.",
    name: "Erik Nordahl",
    company: "Nordahl Elektro",
    initials: "EN",
    color: "bg-navy-800",
  },
];

export default function ForBedrifterPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <section className="pt-12 pb-20 px-4 sm:px-6 bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-navy-800/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-coral-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="max-w-xl">
            <RevealOnScroll>
              <div className="inline-flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 mb-8">
                <span className="w-2 h-2 rounded-full bg-coral-500 animate-pulse" />
                <span className="text-sm text-navy-200 font-medium">
                  Åpent for nye bedrifter
                </span>
              </div>
              <h1 className="font-extrabold text-4xl md:text-5xl lg:text-6xl text-white mb-6 leading-tight">
                Få flere kunder uten markedsføring
              </h1>
              <p className="text-navy-300 text-lg md:text-xl leading-relaxed mb-10 max-w-2xl">
                Taskly matcher deg med kunder som trenger akkurat det du tilbyr.
                Ingen kald-ringing, ingen annonser — bare relevante henvendelser
                fra motiverte kunder.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="cta" size="lg" asChild>
                  <Link href="/registrer-bedrift">
                    Registrer deg som bedrift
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
          <RevealOnScroll direction="right" className="hidden md:flex items-center justify-center">
            <Image
              src="/illustrations/business-growth.png"
              alt="Voks bedriften med Taskly"
              width={500}
              height={500}
              className="w-72 h-72 drop-shadow-2xl"
            />
          </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className="py-16 px-4 sm:px-6 bg-navy-50">
        <div className="max-w-6xl mx-auto">
          <StaggerChildren className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 text-center">
            <StaggerChild>
              <div className="font-extrabold text-2xl sm:text-3xl md:text-4xl text-navy-600">
                <AnimatedCounter target={1000} suffix="+" />
              </div>
              <p className="text-dim text-sm mt-1">Bedrifter</p>
            </StaggerChild>
            <StaggerChild>
              <div className="font-extrabold text-2xl sm:text-3xl md:text-4xl text-navy-600">
                <AnimatedCounter target={500} suffix="+" />
              </div>
              <p className="text-dim text-sm mt-1">
                Jobber per uke
              </p>
            </StaggerChild>
            <StaggerChild>
              <div className="font-extrabold text-2xl sm:text-3xl md:text-4xl text-coral-600 tabular-nums">
                95%
              </div>
              <p className="text-dim text-sm mt-1">
                Fornøyde kunder
              </p>
            </StaggerChild>
            <StaggerChild>
              <div className="font-extrabold text-2xl sm:text-3xl md:text-4xl text-coral-600 tabular-nums">
                4.8
              </div>
              <p className="text-dim text-sm mt-1">
                Snittkarakter
              </p>
            </StaggerChild>
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Benefits ─── */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-sm font-semibold text-navy-600 mb-2">Fordeler</p>
            <h2 className="font-bold text-3xl md:text-4xl text-ink">
              Hvorfor velge Taskly?
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit) => (
              <StaggerChild
                key={benefit.title}
                className="bg-white rounded-[14px] p-8 border border-edge"
              >
                <benefit.icon className="w-10 h-10 text-navy-600 mb-5" />
                <h3 className="font-semibold text-lg text-ink mb-3">
                  {benefit.title}
                </h3>
                <p className="text-sm text-dim leading-relaxed">
                  {benefit.text}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Dashboard Preview ─── */}
      <section className="py-24 px-4 sm:px-6 bg-cream">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <RevealOnScroll>
              <div className="bg-navy-950 rounded-[14px] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-navy-800 rounded-full -translate-y-1/2 translate-x-1/2 opacity-30" />
                <div className="relative z-10">
                  <h3 className="font-bold text-2xl mb-2">
                    Bedrifts-dashboard
                  </h3>
                  <p className="text-navy-400 text-sm mb-8">
                    Alt du trenger for å vokse
                  </p>
                  <div className="space-y-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Nye forespørsler</p>
                        <p className="text-xs text-navy-400">Denne uken</p>
                      </div>
                      <span className="font-bold text-2xl text-coral-400 tabular-nums">
                        12
                      </span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Konvertering</p>
                        <p className="text-xs text-navy-400">
                          Tilbud &rarr; bestilling
                        </p>
                      </div>
                      <span className="font-bold text-2xl text-coral-400 tabular-nums">
                        34%
                      </span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Snittrating</p>
                        <p className="text-xs text-navy-400">
                          Siste 30 dager
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-2xl text-coral-400 tabular-nums">
                          4.8
                        </span>
                        <Star className="w-4 h-4 text-coral-400 fill-coral-400" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll direction="right">
              <p className="text-sm font-semibold text-navy-600 mb-2">
                Dashboard
              </p>
              <h2 className="font-bold text-3xl md:text-4xl text-ink mb-6">
                Ditt kontrollpanel for vekst
              </h2>
              <p className="text-dim leading-relaxed mb-8">
                Få oversikt over forespørsler, tilbud, statistikk og
                kapasitetsstyring — alt samlet i ett brukervennlig dashboard
                designet for håndverksbedrifter.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "Oversikt over alle forespørsler og bestillinger",
                  "Detaljert inntekts- og konverteringsstatistikk",
                  "Meldingssystem for kundekommunikasjon",
                  "Profil- og tjenesteredigering",
                  "Kapasitetsstyring og kalendervisning",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-sm text-dim"
                  >
                    <Check className="w-5 h-5 text-navy-600 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <h2 className="font-bold text-3xl md:text-4xl text-ink mb-4">
              Hva bedrifter sier om oss
            </h2>
          </RevealOnScroll>
          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <StaggerChild key={testimonial.name}>
                <div className="rounded-[14px] border border-edge bg-white p-6 h-full">
                  <p className="text-sm leading-relaxed text-dim">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white ${testimonial.color}`}
                    >
                      {testimonial.initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {testimonial.name}
                      </p>
                      <p className="text-xs text-dim">
                        {testimonial.company}
                      </p>
                    </div>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── How to get started ─── */}
      <section className="py-24 px-4 sm:px-6 bg-cream">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-sm font-semibold text-navy-600 mb-2">
              Kom i gang
            </p>
            <h2 className="font-bold text-3xl md:text-4xl text-ink">
              Tre steg til flere kunder
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
            <div className="hidden md:block absolute top-[7rem] left-[20%] right-[20%] h-0.5 bg-navy-100" />

            <StaggerChild className="text-center relative">
              <div className="w-14 h-14 mx-auto rounded-full bg-navy-600 text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                1
              </div>
              <h3 className="font-semibold text-lg text-ink mb-3">
                Opprett profil
              </h3>
              <p className="text-dim text-sm leading-relaxed">
                Registrer deg, legg til tjenester og kompetanseområder.
                Verifiseringsprosessen tar under 24 timer.
              </p>
            </StaggerChild>

            <StaggerChild className="text-center relative">
              <div className="w-14 h-14 mx-auto rounded-full bg-navy-600 text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                2
              </div>
              <h3 className="font-semibold text-lg text-ink mb-3">
                Motta forespørsler
              </h3>
              <p className="text-dim text-sm leading-relaxed">
                Bli matchet med kunder som trenger dine tjenester. Send tilbud
                direkte fra dashboardet.
              </p>
            </StaggerChild>

            <StaggerChild className="text-center relative">
              <div className="w-14 h-14 mx-auto rounded-full bg-navy-600 text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                3
              </div>
              <h3 className="font-semibold text-lg text-ink mb-3">
                Voks bedriften
              </h3>
              <p className="text-dim text-sm leading-relaxed">
                Bygg omdømme med gode anmeldelser, få mer synlighet og øk
                omsetningen — uten markedsføringsbudsjett.
              </p>
            </StaggerChild>
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Dark CTA ─── */}
      <section className="py-24 px-4 sm:px-6 bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-navy-800/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-coral-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <h2 className="font-bold text-3xl md:text-5xl text-white mb-6 leading-tight">
              Klar for flere kunder?
            </h2>
            <p className="text-navy-300 text-lg mb-10 max-w-xl mx-auto">
              Registrer bedriften din i dag og begynn å motta oppdrag. Det tar
              under 5 minutter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="cta" size="lg" asChild>
                <Link
                  href="/registrer-bedrift"
                  className="inline-flex items-center gap-2"
                >
                  Registrer deg nå
                  <ArrowRight className="w-4 h-4" />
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
