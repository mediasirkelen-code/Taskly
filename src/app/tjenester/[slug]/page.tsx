import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  ShieldCheck,
  Users,
  Star,
  Clock,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Zap,
  ThumbsUp,
  MessageSquareHeart,
} from "lucide-react";
import {
  allCategories,
  getCategoryBySlug,
  getRelatedCategories,
} from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return allCategories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "Kategori ikke funnet" };
  return {
    title: `${category.name} – Finn de beste fagfolkene | Taskly`,
    description: category.description,
  };
}

const benefits = [
  {
    icon: BadgeCheck,
    title: "Kvalitetssikret arbeid",
    description:
      "Alle fagfolk er verifiserte med dokumentert erfaring og fagbrev. Du kan stole på at jobben blir gjort riktig.",
  },
  {
    icon: Banknote,
    title: "Konkurransedyktige priser",
    description:
      "Motta flere anbud og sammenlign priser transparent. Du velger alltid tilbudet som passer deg best.",
  },
  {
    icon: Zap,
    title: "Rask oppstart",
    description:
      "Få tilbud innen timer, ikke dager. De fleste prosjekter kan startes opp i løpet av få dager.",
  },
  {
    icon: ShieldCheck,
    title: "Trygg prosess",
    description:
      "Sikker betaling, ekte anmeldelser og dedikert kundeservice gjennom hele prosjektet.",
  },
];

const testimonials = [
  {
    name: "Marte E.",
    location: "Oslo",
    rating: 5,
    text: "Fikk tre anbud innen to timer. Veldig fornøyd med håndverkeren vi valgte — jobben ble gjort raskere enn forventet.",
  },
  {
    name: "Lars J.",
    location: "Bergen",
    rating: 5,
    text: "Enkel prosess fra start til slutt. Taskly gjorde det trygt å finne riktig fagperson til et stort prosjekt.",
  },
  {
    name: "Ingrid S.",
    location: "Trondheim",
    rating: 5,
    text: "Vi fikk priser som var betydelig lavere enn forventet. Kvaliteten var likevel topp. Anbefaler sterkt!",
  },
];

const faqs = [
  {
    q: "Hva koster det å bruke Taskly?",
    a: "Det er helt gratis for deg som kunde. Du betaler kun for selve arbeidet til håndverkeren du velger. Ingen skjulte kostnader.",
  },
  {
    q: "Hvor raskt får jeg anbud?",
    a: "De fleste mottar 2–5 anbud innen 24 timer. I populære kategorier kan du få det første tilbudet allerede innen en time.",
  },
  {
    q: "Er håndverkerne verifiserte?",
    a: "Ja. Alle bedrifter på Taskly er verifisert med organisasjonsnummer, og mange har dokumentert fagbrev og sertifiseringer.",
  },
  {
    q: "Hva om jeg ikke er fornøyd med arbeidet?",
    a: "Taskly har et reklamasjonssystem. Kontakt oss, så hjelper vi deg med å finne en løsning sammen med håndverkeren.",
  },
];

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const relatedCategories = getRelatedCategories(slug);

  return (
    <>
      {/* ─── Hero — Split layout with decorative icon ─── */}
      <section className="bg-sand-100 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Content */}
            <RevealOnScroll direction="left">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
                <Star className="size-3.5 fill-primary" />
                Populær kategori
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                Finn den beste{" "}
                <span className="text-primary">
                  {category.name.toLowerCase()}
                </span>
                -eksperten
              </h1>

              <p className="mt-5 text-lg text-muted-foreground max-w-lg leading-relaxed">
                {category.description}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button variant="cta" size="xl" asChild>
                  <Link href={`/opprett-jobb?kategori=${slug}`}>
                    Få gratis anbud
                  </Link>
                </Button>
                <span className="text-sm text-muted-foreground">
                  Ingen forpliktelser
                </span>
              </div>

              {/* Trust strip */}
              <div className="mt-8 flex flex-wrap gap-5 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CheckCircle className="size-4 text-primary" />
                  Gratis og uforpliktende
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="size-4 text-primary" />
                  Svar innen 24 timer
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" />
                  Verifiserte fagfolk
                </span>
              </div>
            </RevealOnScroll>

            {/* Decorative icon card */}
            <RevealOnScroll direction="right" className="hidden lg:flex items-center justify-center">
              <div className="relative">
                {/* Glow ring */}
                <div className="absolute inset-0 rounded-[2rem] bg-primary/5 blur-3xl scale-110" />
                <div className="relative rounded-[2rem] border border-sand-200 bg-white p-12 shadow-xl">
                  <CategoryIcon
                    slug={slug}
                    name={category.name}
                    size={200}
                    className="h-48 w-48 drop-shadow-lg"
                  />
                  <div className="mt-6 text-center">
                    <p className="text-xl font-bold text-foreground">
                      {category.name}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      på Taskly
                    </p>
                  </div>

                  {/* Floating badges */}
                  <div className="absolute -top-3 -right-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta-500 text-white shadow-lg">
                    <Users className="size-6" />
                  </div>
                  <div className="absolute -bottom-3 -left-3 rounded-full bg-white border border-sand-200 shadow-lg px-4 py-2 text-sm font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="size-3.5 fill-terracotta-500 text-terracotta-500"
                          />
                        ))}
                      </span>
                      4.8
                    </span>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Stats bar ─── */}
      <section className="bg-white border-b border-sand-200">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <StaggerChildren className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { value: "500+", label: "Kvalifiserte fagfolk" },
              { value: "24t", label: "Gjennomsnittlig responstid" },
              { value: "4.8", label: "Snittkarakter fra kunder" },
              { value: "97%", label: "Fornøyde oppdragsgivere" },
            ].map((stat) => (
              <StaggerChild key={stat.label} className="text-center">
                <p className="text-3xl font-extrabold tracking-tight text-primary">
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

      {/* ─── How it works — inline 3-step ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">
              Enklere enn du tror
            </p>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Slik bestiller du {category.name.toLowerCase()}
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3 md:gap-0">
            {[
              {
                num: "01",
                title: "Beskriv jobben",
                description: `Fortell oss hva du trenger — det tar bare noen minutter. Vær så detaljert som mulig om ditt ${category.name.toLowerCase()}-prosjekt.`,
                accent: "bg-primary",
              },
              {
                num: "02",
                title: "Motta anbud",
                description:
                  "Kvalifiserte fagfolk sender deg anbud med pris og tidsestimat. Du mottar vanligvis 2–5 tilbud.",
                accent: "bg-terracotta-500",
              },
              {
                num: "03",
                title: "Velg og start",
                description:
                  "Sammenlign profiler, anmeldelser og priser. Velg håndverkeren du føler deg trygg på.",
                accent: "bg-primary",
              },
            ].map((step, i) => (
              <StaggerChild
                key={step.num}
                className="relative flex flex-col items-center text-center px-4 md:px-8"
              >
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 left-[calc(50%+2rem)] w-[calc(100%-4rem)] border-t-2 border-dashed border-sand-200" />
                )}
                <span className="text-[5rem] font-extrabold leading-none text-primary/[0.06] select-none">
                  {step.num}
                </span>
                <div
                  className={`-mt-8 mb-4 flex h-10 w-10 items-center justify-center rounded-full ${step.accent} text-sm font-bold text-white shadow-md relative z-10`}
                >
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <RevealOnScroll className="mt-14 text-center">
            <Button variant="cta" size="xl" asChild>
              <Link href={`/opprett-jobb?kategori=${slug}`}>
                Legg ut jobb gratis
              </Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Benefits — 2x2 grid with icons and accent borders ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">
              Trygt og enkelt
            </p>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Fordeler med å bruke Taskly for{" "}
              {category.name.toLowerCase()}
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 sm:grid-cols-2">
            {benefits.map((benefit, i) => (
              <StaggerChild
                key={benefit.title}
                className="group relative overflow-hidden rounded-xl border border-sand-200 bg-white p-6 transition-all hover:shadow-lg hover:border-primary/30"
              >
                {/* Accent top border */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 ${i % 2 === 0 ? "bg-primary" : "bg-terracotta-500"}`}
                />
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${i % 2 === 0 ? "bg-teal-50" : "bg-terracotta-50"}`}
                  >
                    <benefit.icon
                      className={`size-6 ${i % 2 === 0 ? "text-primary" : "text-terracotta-600"}`}
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Social Proof — Testimonials ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">
              Ekte tilbakemeldinger
            </p>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Hva kundene sier
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {testimonials.map((review) => (
              <StaggerChild
                key={review.name}
                className="rounded-xl border border-sand-200 bg-sand-50 p-6 flex flex-col"
              >
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`size-4 ${
                        i < review.rating
                          ? "fill-terracotta-500 text-terracotta-500"
                          : "fill-sand-200 text-sand-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed flex-1">
                  &ldquo;{review.text}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3 pt-4 border-t border-sand-200">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {review.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {review.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {review.location}
                    </p>
                  </div>
                </div>
            </StaggerChild>
            ))}
          </StaggerChildren>

          <RevealOnScroll className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              <MessageSquareHeart className="inline size-4 text-primary mr-1.5 -mt-0.5" />
              Basert på{" "}
              <span className="font-semibold text-foreground">1 200+</span>{" "}
              verifiserte anmeldelser
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── FAQ — Accordion ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl">
            <RevealOnScroll className="text-center mb-12">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                Ofte stilte spørsmål
              </h2>
              <p className="mt-3 text-muted-foreground">
                Alt du trenger å vite om å bestille{" "}
                {category.name.toLowerCase()} via Taskly
              </p>
            </RevealOnScroll>

            <StaggerChildren className="space-y-3">
              {faqs.map((faq) => (
                <StaggerChild key={faq.q}>
                <details className="group rounded-xl border border-sand-200 bg-white">
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-4 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span className="ml-4 shrink-0 text-lg text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                    {faq.a}
                  </div>
                </details>
                </StaggerChild>
              ))}
            </StaggerChildren>
          </div>
        </div>
      </section>

      {/* ─── Dark CTA ─── */}
      <section className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <RevealOnScroll className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Klar for å starte ditt{" "}
              <span className="text-terracotta-400">
                {category.name.toLowerCase()}
              </span>
              -prosjekt?
            </h2>
            <p className="mt-5 text-lg text-white/70 leading-relaxed">
              Beskriv jobben du trenger hjelp med og motta anbud fra
              kvalifiserte fagfolk i ditt område — helt gratis.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button variant="cta" size="xl" asChild>
                <Link href={`/opprett-jobb?kategori=${slug}`}>
                  Få gratis anbud nå
                </Link>
              </Button>
              <Link
                href="/slik-fungerer-det"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 hover:text-white transition-colors"
              >
                Slik fungerer det <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-white/50">
              <span className="flex items-center gap-2">
                <CheckCircle className="size-4 text-terracotta-400" />
                Gratis og uforpliktende
              </span>
              <span className="flex items-center gap-2">
                <ThumbsUp className="size-4 text-terracotta-400" />
                2–5 anbud innen 24 timer
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-terracotta-400" />
                Verifiserte bedrifter
              </span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Related categories ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                Relaterte tjenester
              </h2>
              <p className="mt-2 text-muted-foreground">
                Trenger du hjelp med noe annet? Utforsk lignende kategorier.
              </p>
            </div>
            <Link
              href="/tjenester"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Alle tjenester <ArrowRight className="size-4" />
            </Link>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-4 sm:grid-cols-3">
            {relatedCategories.map((related) => (
              <StaggerChild key={related.slug}>
              <Link
                href={`/tjenester/${related.slug}`}
                className="group flex items-center gap-4 rounded-xl border border-sand-200 bg-white p-5 transition-all hover:border-primary/40 hover:shadow-md cursor-pointer"
              >
                <CategoryIcon
                  slug={related.slug}
                  name={related.name}
                  size={64}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {related.name}
                  </span>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {related.description}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-sand-300 group-hover:text-primary transition-colors ml-auto" />
              </Link>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/tjenester"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Se alle tjenester <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
