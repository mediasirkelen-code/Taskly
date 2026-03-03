import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/sections/page-hero";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

export const metadata: Metadata = {
  title: "Om oss | Taskly",
};

const values = [
  {
    icon: Heart,
    title: "Tillit",
    description:
      "Vi bygger tillit i hver eneste interaksjon. Gjennomsiktighet og ærlighet er grunnlaget for alt vi gjør.",
  },
  {
    icon: Shield,
    title: "Kvalitet",
    description:
      "Kun verifiserte fagfolk får plass på plattformen vår. Slik sikrer vi at du alltid får arbeid av høy standard.",
  },
  {
    icon: Zap,
    title: "Enkelhet",
    description:
      "Vi gjør det enkelt for alle — enten du trenger hjelp eller tilbyr tjenester. Færre klikk, raskere resultater.",
  },
];

const team = [
  { initials: "EH", name: "Erik Hansen", role: "Daglig leder" },
  { initials: "IA", name: "Ingrid Andersen", role: "Produktsjef" },
  { initials: "KB", name: "Kristian Berg", role: "Teknisk leder" },
  { initials: "SL", name: "Sara Larsen", role: "Markedssjef" },
];

export default function OmOssPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <PageHero
        title="Om"
        highlight="Taskly"
        description="Vi bygger Norges mest pålitelige markedsplass for håndverkstjenester."
      />

      {/* ─── Mission / Story ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll>
            <h2 className="text-center text-2xl font-bold sm:text-3xl">
              Vår historie
            </h2>
            <div className="mt-8 space-y-6">
              <p className="text-lg leading-relaxed text-muted-foreground">
                Taskly ble startet fordi vi selv opplevde hvor vanskelig det kunne
                være å finne pålitelige håndverkere. Som huseiere i Norge stod vi
                gang på gang overfor det samme problemet: hvem kan vi stole på, og
                hvordan vet vi at jobben blir gjort skikkelig?
              </p>
              <p className="text-lg leading-relaxed text-muted-foreground">
                Vi tror at enhver boligeier fortjener enkel tilgang til
                kvalifiserte fagfolk — og at dyktige håndverkere fortjener en
                plattform som løfter dem frem. Derfor bygget vi Taskly: en
                markedsplass der tillit, kvalitet og enkelhet står i sentrum.
              </p>
              <p className="text-lg leading-relaxed text-muted-foreground">
                I dag hjelper Taskly tusenvis av nordmenn med å finne riktig
                håndverker til riktig jobb, samtidig som vi gir fagfolk et
                effektivt verktøy for å nå nye kunder og vokse sin virksomhet.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Values ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Våre verdier
            </h2>
          </RevealOnScroll>
          <StaggerChildren className="grid gap-8 md:grid-cols-3">
            {values.map((value) => (
              <StaggerChild
                key={value.title}
                className="rounded-xl border border-sand-200 bg-white p-6 text-center"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <value.icon className="size-6" />
                </div>
                <h3 className="text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {value.description}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Team ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Teamet bak Taskly
            </h2>
          </RevealOnScroll>
          <StaggerChildren className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <StaggerChild
                key={member.name}
                className="rounded-xl border border-sand-200 bg-white p-6 text-center"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                  {member.initials}
                </div>
                <h3 className="font-semibold">{member.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {member.role}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Dual CTA ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <StaggerChildren className="grid gap-8 md:grid-cols-2">
            <StaggerChild className="rounded-xl border border-sand-200 bg-white p-8 text-center">
              <h3 className="text-xl font-bold">Trenger du hjelp?</h3>
              <p className="mt-2 text-muted-foreground">
                Beskriv jobben du trenger gjort og motta anbud fra kvalifiserte
                håndverkere i ditt område.
              </p>
              <div className="mt-6">
                <Button variant="cta" size="lg" asChild>
                  <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
                </Button>
              </div>
            </StaggerChild>
            <StaggerChild className="rounded-xl border border-sand-200 bg-white p-8 text-center">
              <h3 className="text-xl font-bold">Er du håndverker?</h3>
              <p className="mt-2 text-muted-foreground">
                Registrer bedriften din på Taskly og få tilgang til tusenvis av
                nye oppdrag i hele Norge.
              </p>
              <div className="mt-6">
                <Button size="lg" asChild>
                  <Link href="/registrer-bedrift">Registrer bedrift</Link>
                </Button>
              </div>
            </StaggerChild>
          </StaggerChildren>
        </div>
      </section>
    </>
  );
}
