"use client";

import {
  Crown,
  Gift,
  BadgePercent,
  MessageCircle,
  Rocket,
  Vote,
  ArrowRight,
} from "lucide-react";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";
import { FoundingSignupForm } from "@/components/founding/founding-signup-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TOTAL_SPOTS = 50;
const TAKEN_SPOTS = 12;
const REMAINING = TOTAL_SPOTS - TAKEN_SPOTS;

const benefits = [
  {
    icon: Gift,
    title: "Gratis Premium i 12 måneder",
    text: "Full tilgang til alle Premium-funksjoner uten å betale en krone. Verdi: 23 880 kr.",
  },
  {
    icon: Crown,
    title: 'Permanent "Grunnlegger"-badge',
    text: "Synlig merke på bedriftsprofilen som viser at du var blant de første. For alltid.",
  },
  {
    icon: BadgePercent,
    title: "50% rabatt etterpå",
    text: "Etter gratisperioden får du 50% rabatt på Premium-abonnementet — for alltid.",
  },
  {
    icon: MessageCircle,
    title: "Direkte kontakt med teamet",
    text: "Personlig oppfølging og prioritert support direkte fra Taskly-teamet.",
  },
  {
    icon: Rocket,
    title: "Prioritert tilgang",
    text: "Vær først ute med nye funksjoner og verktøy før de lanseres for alle.",
  },
  {
    icon: Vote,
    title: "Medbestemmelse",
    text: "Gi innspill på produktretningen. Din stemme teller ekstra som grunnlegger.",
  },
];

const faq = [
  {
    question: "Hva koster det å bli grunnlegger?",
    answer:
      "Ingenting. Grunnleggerprogrammet er helt gratis. Du får Premium-tilgang i 12 måneder uten kostnad.",
  },
  {
    question: "Hva skjer etter 12 måneder?",
    answer:
      "Etter gratisperioden kan du velge å fortsette med Premium til 50% rabatt (995 kr/mnd), eller nedgradere til en annen plan. Du beholder grunnlegger-badgen uansett.",
  },
  {
    question: "Hvor mange grunnleggere tar dere inn?",
    answer:
      "Vi tar inn maksimalt 50 grunnleggere. Når alle plassene er fylt, stenger vi programmet.",
  },
  {
    question: "Trenger jeg å være et registrert firma?",
    answer:
      "Nei, du kan søke som enkeltpersonforetak eller firma under oppstart. Vi ønsker dyktige fagfolk uansett selskapsform.",
  },
  {
    question: "Når kan jeg begynne å bruke plattformen?",
    answer:
      "Vi gjennomgår søknadene fortløpende og gir deg tilgang innen 2 virkedager etter godkjenning.",
  },
  {
    question: "Hva forventes av meg som grunnlegger?",
    answer:
      "Vi forventer at du bruker plattformen aktivt, gir oss tilbakemelding, og bidrar til å skape et godt fellesskap for håndverkere på Taskly.",
  },
];

export default function GrunnleggerPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <section className="pt-16 pb-20 px-4 sm:px-6 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-slate-800/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-plum-600/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <div className="inline-flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 mb-8">
              <Crown className="size-4 text-plum-400" />
              <span className="text-sm text-white/70 font-medium">
                Begrenset til 50 plasser
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-4xl md:text-5xl lg:text-6xl text-white mb-6 leading-tight">
              Bli grunnlegger av Taskly
            </h1>
            <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10">
              Vi inviterer de første 50 bedriftene til å forme fremtidens
              håndverkerplattform — helt gratis, med varige fordeler.
            </p>

            {/* Spots counter */}
            <div className="inline-flex flex-col items-center bg-white/[0.07] backdrop-blur-sm border border-white/10 rounded-2xl px-8 py-5">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-heading text-4xl font-extrabold text-white tabular-nums">
                  {REMAINING}
                </span>
                <span className="text-white/50 text-sm">av {TOTAL_SPOTS}</span>
              </div>
              <span className="text-white/60 text-sm font-medium">
                plasser igjen
              </span>
              <div className="w-full mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-plum-600 rounded-full transition-all"
                  style={{ width: `${(TAKEN_SPOTS / TOTAL_SPOTS) * 100}%` }}
                />
              </div>
            </div>

            <div className="mt-10">
              <a
                href="#soknad"
                className="inline-flex items-center gap-2 bg-plum-600 text-white hover:bg-plum-700 px-7 py-3 rounded-lg font-medium transition-colors"
              >
                Søk nå
                <ArrowRight className="size-4" />
              </a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Benefits ─── */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">Fordeler</p>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground">
              Hva du får som grunnlegger
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit) => (
              <StaggerChild
                key={benefit.title}
                className="bg-white rounded-xl p-8 border border-muted"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <benefit.icon className="size-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-foreground mb-3">
                  {benefit.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {benefit.text}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Signup Form ─── */}
      <section id="soknad" className="py-20 px-4 sm:px-6 bg-secondary scroll-mt-8">
        <div className="max-w-2xl mx-auto">
          <RevealOnScroll className="text-center mb-10">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
              Søk om grunnleggerplass
            </h2>
            <p className="text-muted-foreground">
              Fyll ut skjemaet under, så tar vi kontakt innen 2 virkedager.
            </p>
          </RevealOnScroll>
          <RevealOnScroll>
            <div className="bg-white rounded-2xl border border-muted p-6 md:p-8">
              <FoundingSignupForm />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
              Vanlige spørsmål
            </h2>
          </RevealOnScroll>
          <RevealOnScroll>
            <Accordion type="single" collapsible className="w-full">
              {faq.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-base">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
