"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
      <span className="text-muted-foreground">{children}</span>
    </li>
  );
}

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

export default function SlikFungererDetPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <section className="bg-sand-100 pt-12 pb-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll className="max-w-2xl">
            <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl leading-tight">
              Slik fungerer{" "}
              <span className="text-primary">Taskly</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              Fra jobbbeskrivelse til ferdig prosjekt — vi gjør det enkelt å
              finne riktig fagperson.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Consumer: Step 1 — Beskriv jobben ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <RevealOnScroll direction="left" className="flex items-center justify-center">
              <Image
                src="/illustrations/step-describe-job.png"
                alt="Beskriv jobben din"
                width={400}
                height={400}
                className="w-48 h-48 md:w-56 md:h-56 drop-shadow-lg"
              />
            </RevealOnScroll>
            <RevealOnScroll direction="right">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="font-extrabold text-2xl text-white">1</span>
                </div>
                <h2 className="font-bold text-3xl md:text-4xl text-foreground">
                  Beskriv jobben din
                </h2>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Fortell oss hva du trenger hjelp med. Jo mer detaljer du gir —
                som omfang, tidsramme og beliggenhet — desto bedre anbud får du
                tilbake. Det tar bare noen minutter.
              </p>
              <ul className="space-y-4">
                <CheckItem>Velg kategori — fra rørlegger til maler</CheckItem>
                <CheckItem>Beskriv jobben med tittel og detaljer</CheckItem>
                <CheckItem>Legg til bilder, budsjett og tidsfrist</CheckItem>
              </ul>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Consumer: Step 2 — Motta anbud ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-sand-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <RevealOnScroll direction="left" className="md:order-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="font-extrabold text-2xl text-white">2</span>
                </div>
                <h2 className="font-bold text-3xl md:text-4xl text-foreground">
                  Motta anbud fra fagfolk
                </h2>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Lene deg tilbake mens kvalifiserte håndverkere i ditt område
                konkurrerer om jobben din. Du får vanligvis 2–5 tilbud innen
                kort tid.
              </p>
              <ul className="space-y-4">
                <CheckItem>Motta anbud fra verifiserte fagfolk i ditt område</CheckItem>
                <CheckItem>Sammenlign pris, erfaring og tilgjengelighet</CheckItem>
                <CheckItem>Les ekte anmeldelser fra tidligere kunder</CheckItem>
              </ul>
            </RevealOnScroll>
            <RevealOnScroll direction="right" className="md:order-2 flex items-center justify-center">
              <Image
                src="/illustrations/step-receive-offers.png"
                alt="Motta anbud fra fagfolk"
                width={400}
                height={400}
                className="w-48 h-48 md:w-56 md:h-56 drop-shadow-lg"
              />
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Consumer: Step 3 — Sammenlign og velg ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <RevealOnScroll direction="left" className="flex items-center justify-center">
              <Image
                src="/illustrations/step-compare-choose.png"
                alt="Sammenlign og velg"
                width={400}
                height={400}
                className="w-48 h-48 md:w-56 md:h-56 drop-shadow-lg"
              />
            </RevealOnScroll>
            <RevealOnScroll direction="right">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="font-extrabold text-2xl text-white">3</span>
                </div>
                <h2 className="font-bold text-3xl md:text-4xl text-foreground">
                  Sammenlign og velg
                </h2>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Se gjennom profiler, les anmeldelser fra tidligere kunder, og
                sammenlign priser. Du har full oversikt og velger selv hvem som
                passer best for jobben.
              </p>
              <ul className="space-y-4">
                <CheckItem>Se profiler med bilder og kompetanse</CheckItem>
                <CheckItem>Kommuniser direkte gjennom plattformen</CheckItem>
                <CheckItem>Velg trygt — ingen forpliktelser før du aksepterer</CheckItem>
              </ul>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Consumer: Step 4 — Jobben utføres ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-sand-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <RevealOnScroll direction="left" className="md:order-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="font-extrabold text-2xl text-white">4</span>
                </div>
                <h2 className="font-bold text-3xl md:text-4xl text-foreground">
                  Jobben utføres
                </h2>
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Håndverkeren utfører jobben som avtalt. Du kan kommunisere
                direkte gjennom plattformen, og vi står klar med
                kvalitetsgaranti hvis noe ikke er som det skal.
              </p>
              <ul className="space-y-4">
                <CheckItem>Følg fremgangen i sanntid</CheckItem>
                <CheckItem>Betal trygt via plattformen</CheckItem>
                <CheckItem>Gi en anmeldelse og hjelp andre</CheckItem>
              </ul>
            </RevealOnScroll>
            <RevealOnScroll direction="right" className="md:order-2 flex items-center justify-center">
              <Image
                src="/illustrations/step-job-complete.png"
                alt="Jobben utføres"
                width={400}
                height={400}
                className="w-48 h-48 md:w-56 md:h-56 drop-shadow-lg"
              />
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Consumer CTA ─── */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <RevealOnScroll>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl mb-4">
              Klar til å legge ut en jobb?
            </h2>
            <p className="text-muted-foreground mb-8">
              Det er gratis å legge ut en jobb og motta anbud fra kvalifiserte fagfolk.
            </p>
            <Button variant="cta" size="lg" asChild>
              <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Business Flow Header ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-sand-100">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-sm font-semibold text-primary mb-2">
              For fagfolk og bedrifter
            </p>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Slik får du nye oppdrag
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
            <div className="hidden md:block absolute top-[7rem] left-[20%] right-[20%] h-0.5 bg-sand-200" />

            <StaggerChild className="text-center relative">
              <Image
                src="/illustrations/business-growth.png"
                alt="Registrer bedriften"
                width={200}
                height={200}
                className="w-28 h-28 mx-auto mb-4"
              />
              <div className="w-14 h-14 mx-auto rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                1
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-3">
                Registrer bedriften
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Opprett en gratis bedriftsprofil. Legg til tjenester,
                kompetanseområder og tidligere prosjekter for å bygge tillit.
              </p>
            </StaggerChild>

            <StaggerChild className="text-center relative">
              <Image
                src="/illustrations/business-leads.png"
                alt="Motta relevante oppdrag"
                width={200}
                height={200}
                className="w-28 h-28 mx-auto mb-4"
              />
              <div className="w-14 h-14 mx-auto rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                2
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-3">
                Motta relevante oppdrag
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Få varsler om nye jobber som matcher dine ferdigheter og ditt
                område. De riktige oppdragene kommer til deg.
              </p>
            </StaggerChild>

            <StaggerChild className="text-center relative">
              <Image
                src="/illustrations/business-dashboard.png"
                alt="Gi anbud og vinn jobber"
                width={200}
                height={200}
                className="w-28 h-28 mx-auto mb-4"
              />
              <div className="w-14 h-14 mx-auto rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg mb-6 relative z-10">
                3
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-3">
                Gi anbud og vinn jobber
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Send konkurransedyktige anbud på jobbene du ønsker. Vis frem din
                kompetanse og bygg opp gode anmeldelser over tid.
              </p>
            </StaggerChild>
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Business CTA ─── */}
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <RevealOnScroll>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl mb-4">
              Er du håndverker?
            </h2>
            <p className="text-muted-foreground mb-8">
              Registrer deg gratis og få tilgang til tusenvis av relevante
              oppdrag i ditt område.
            </p>
            <Button variant="cta" size="lg" asChild>
              <Link href="/registrer-bedrift">Registrer bedrift gratis</Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Trust Section ─── */}
      <section className="py-20 md:py-24 px-4 sm:px-6 bg-sand-100">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <h2 className="font-bold text-3xl md:text-4xl text-foreground mb-4">
              Derfor velger folk Taskly
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Trygghet i hvert steg av prosessen
            </p>
          </RevealOnScroll>
          <StaggerChildren className="grid md:grid-cols-3 gap-8">
            <StaggerChild>
              <div className="bg-white rounded-xl p-8 text-center border border-sand-200 h-full">
                <Image
                  src="/illustrations/trust-verified.png"
                  alt="Verifiserte fagfolk"
                  width={200}
                  height={200}
                  className="mx-auto mb-5 w-20 h-20"
                />
                <h3 className="font-bold text-lg text-foreground mb-3">
                  Verifiserte fagfolk
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Alle fagfolk gjennomgår en verifiseringsprosess. Vi
                  kontrollerer dokumentasjon, forsikring og referanser.
                </p>
              </div>
            </StaggerChild>
            <StaggerChild>
              <div className="bg-white rounded-xl p-8 text-center border border-sand-200 h-full">
                <Image
                  src="/illustrations/trust-quality.png"
                  alt="Kvalitetsgaranti"
                  width={200}
                  height={200}
                  className="mx-auto mb-5 w-20 h-20"
                />
                <h3 className="font-bold text-lg text-foreground mb-3">
                  Kvalitetsgaranti
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Vi står bak kvaliteten på arbeidet som utføres. Hvis noe ikke
                  er som avtalt, hjelper vi deg med å løse saken.
                </p>
              </div>
            </StaggerChild>
            <StaggerChild>
              <div className="bg-white rounded-xl p-8 text-center border border-sand-200 h-full">
                <Image
                  src="/illustrations/trust-communication.png"
                  alt="Direkte kommunikasjon"
                  width={200}
                  height={200}
                  className="mx-auto mb-5 w-20 h-20"
                />
                <h3 className="font-bold text-lg text-foreground mb-3">
                  Direkte kommunikasjon
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Send meldinger direkte til håndverkeren gjennom plattformen.
                  Still spørsmål og avklar detaljer på ett sted.
                </p>
              </div>
            </StaggerChild>
          </StaggerChildren>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-20 md:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <RevealOnScroll className="text-center mb-14">
            <h2 className="font-bold text-3xl md:text-4xl text-foreground mb-4">
              Ofte stilte spørsmål
            </h2>
            <p className="text-muted-foreground text-lg">
              Alt du lurer på om Taskly, samlet på ett sted
            </p>
          </RevealOnScroll>
          <RevealOnScroll>
            <div className="space-y-4">
              {faqItems.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-xl border border-sand-200 bg-white"
                >
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-4 text-base font-semibold text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <span className="ml-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Dark CTA ─── */}
      <section className="py-20 md:py-28 px-4 sm:px-6 bg-teal-950 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-800/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-terracotta-600/10 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <h2 className="font-bold text-3xl md:text-4xl lg:text-5xl text-white mb-5 leading-tight">
              Klar for å prøve?
            </h2>
            <p className="text-white/60 text-lg md:text-xl leading-relaxed mb-10 max-w-xl mx-auto">
              Bli med tusenvis av fornøyde kunder og fagfolk som allerede bruker
              Taskly for enklere håndverkerarbeid.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="cta" size="lg" asChild>
                <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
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
