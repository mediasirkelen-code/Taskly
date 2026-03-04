import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  ShieldCheck,
  Star,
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
  findGroupBySlug,
} from "@/data/categories";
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

/** Map of category group titles to hero background images */
const groupHeroImages: Record<string, string> = {
  "Bad & Våtrom": "/illustrations/hero-bad-vatrom.png",
  "Kjøkken & Garderobe": "/illustrations/hero-kjokken-garderobe.png",
  "Gulv & Overflater": "/illustrations/hero-gulv-overflater.png",
  "Tak & Fasade": "/illustrations/hero-tak-fasade.png",
  "Hage & Utendørs": "/illustrations/hero-hage-utendors.png",
  "Elektro & Teknikk": "/illustrations/hero-elektro-teknikk.png",
  "Rør & VVS": "/illustrations/hero-ror-vvs.png",
  "Maling & Overflatebehandling": "/illustrations/hero-maling.png",
  "Snekker & Bygg": "/illustrations/hero-snekker-bygg.png",
  "Service & Annet": "/illustrations/hero-service-annet.png",
};

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const relatedCategories = getRelatedCategories(slug);
  const group = findGroupBySlug(slug);
  const heroImage = group ? groupHeroImages[group.groupTitle] : undefined;

  return (
    <>
      {/* ─── Hero — Full-width dark ─── */}
      <section className="relative bg-navy-950 overflow-hidden">
        {heroImage && (
          <>
            <Image
              src={heroImage}
              alt=""
              fill
              className="object-cover opacity-40"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-950/40 to-navy-950" />
          </>
        )}
        <div className="relative mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
          <RevealOnScroll className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Finn den beste{" "}
              <span className="text-coral-400">
                {category.name.toLowerCase()}
              </span>
              -eksperten
            </h1>

            <p className="mt-5 text-lg text-navy-300 max-w-xl mx-auto leading-relaxed">
              {category.description}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Button variant="cta" size="xl" asChild>
                <Link href={`/opprett-jobb?kategori=${slug}`}>
                  Få gratis anbud
                </Link>
              </Button>
              <span className="text-sm text-navy-400">
                Ingen forpliktelser
              </span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── How it works — Split top bar cards ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-navy-600 mb-2">
              Enklere enn du tror
            </p>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Slik bestiller du {category.name.toLowerCase()}
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Beskriv jobben",
                description: `Fortell oss hva du trenger — det tar bare noen minutter. Vær så detaljert som mulig om ditt ${category.name.toLowerCase()}-prosjekt.`,
              },
              {
                num: "02",
                title: "Motta anbud",
                description:
                  "Kvalifiserte fagfolk sender deg anbud med pris og tidsestimat. Du mottar vanligvis 2–5 tilbud.",
              },
              {
                num: "03",
                title: "Velg og start",
                description:
                  "Sammenlign profiler, anmeldelser og priser. Velg håndverkeren du føler deg trygg på.",
              },
            ].map((step, i) => (
              <StaggerChild
                key={step.num}
                className="overflow-hidden rounded-[14px] border border-sandstone bg-white shadow-sm"
              >
                {/* Split top bar */}
                <div className="flex h-1">
                  <div className="flex-[3] bg-navy-600" />
                  <div className="flex-1 bg-coral-500" />
                </div>
                <div className="p-6 text-center">
                  <div className="mx-auto mb-4 flex size-10 items-center justify-center rounded-full bg-navy-600 text-sm font-bold text-white shadow-md">
                    {i + 1}
                  </div>
                  <h3 className="text-lg font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-dim leading-relaxed">
                    {step.description}
                  </p>
                </div>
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

      {/* ─── Benefits — Split top bar cards ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-navy-600 mb-2">
              Trygt og enkelt
            </p>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Fordeler med å bruke Taskly for{" "}
              {category.name.toLowerCase()}
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <StaggerChild
                key={benefit.title}
                className="overflow-hidden rounded-[14px] border bg-white shadow-sm"
              >
                {/* Split top bar */}
                <div className="flex h-1">
                  <div className="flex-[3] bg-navy-600" />
                  <div className="flex-1 bg-coral-500" />
                </div>
                <div className="flex items-start gap-4 p-6">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-navy-50">
                    <benefit.icon className="size-6 text-navy-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-dim leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Social Proof — Split top bar testimonials ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-navy-600 mb-2">
              Ekte tilbakemeldinger
            </p>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Hva kundene sier
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {testimonials.map((review) => (
              <StaggerChild
                key={review.name}
                className="flex flex-col overflow-hidden rounded-[14px] border border-sandstone bg-white shadow-sm"
              >
                {/* Split top bar */}
                <div className="flex h-1">
                  <div className="flex-[3] bg-navy-600" />
                  <div className="flex-1 bg-coral-500" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${
                          i < review.rating
                            ? "fill-coral-500 text-coral-500"
                            : "fill-navy-100 text-navy-100"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-ink leading-relaxed flex-1">
                    &ldquo;{review.text}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-3 pt-4 border-t border-sandstone">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-600/10 text-xs font-bold text-navy-600">
                      {review.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {review.name}
                      </p>
                      <p className="text-xs text-dim">
                        {review.location}
                      </p>
                    </div>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <RevealOnScroll className="mt-10 text-center">
            <p className="text-sm text-dim">
              <MessageSquareHeart className="inline size-4 text-navy-600 mr-1.5 -mt-0.5" />
              Basert på{" "}
              <span className="font-semibold text-ink">1 200+</span>{" "}
              verifiserte anmeldelser
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── FAQ — Split top bar accordion ─── */}
      <section className="bg-navy-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl">
            <RevealOnScroll className="text-center mb-12">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Ofte stilte spørsmål
              </h2>
              <p className="mt-3 text-dim">
                Alt du trenger å vite om å bestille{" "}
                {category.name.toLowerCase()} via Taskly
              </p>
            </RevealOnScroll>

            <StaggerChildren className="space-y-3">
              {faqs.map((faq) => (
                <StaggerChild key={faq.q}>
                <details className="group overflow-hidden rounded-[14px] border border-edge bg-white shadow-sm">
                  {/* Split top bar */}
                  <div className="flex h-1">
                    <div className="flex-[3] bg-navy-600" />
                    <div className="flex-1 bg-coral-500" />
                  </div>
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span className="ml-4 shrink-0 text-lg text-dim transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-5 text-sm text-dim leading-relaxed">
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
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <RevealOnScroll className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Klar for å starte ditt{" "}
              <span className="text-coral-400">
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
                <CheckCircle className="size-4 text-coral-400" />
                Gratis og uforpliktende
              </span>
              <span className="flex items-center gap-2">
                <ThumbsUp className="size-4 text-coral-400" />
                2–5 anbud innen 24 timer
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-coral-400" />
                Verifiserte bedrifter
              </span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Related categories ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Relaterte tjenester
              </h2>
              <p className="mt-2 text-dim">
                Trenger du hjelp med noe annet? Utforsk lignende kategorier.
              </p>
            </div>
            <Link
              href="/tjenester"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-navy-600 hover:underline"
            >
              Alle tjenester <ArrowRight className="size-4" />
            </Link>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-4 sm:grid-cols-3">
            {relatedCategories.map((related) => (
              <StaggerChild key={related.slug}>
              <Link
                href={`/tjenester/${related.slug}`}
                className="group block overflow-hidden rounded-[14px] border border-sandstone bg-white shadow-sm transition-all hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10"
              >
                {/* Split top bar */}
                <div className="flex h-1">
                  <div className="flex-[3] bg-navy-600" />
                  <div className="flex-1 bg-coral-500" />
                </div>
                <div className="flex items-center gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <span className="text-base font-semibold text-navy-950 group-hover:text-coral-700 transition-colors">
                      {related.name}
                    </span>
                    <p className="mt-1 text-xs text-dim line-clamp-2">
                      {related.description}
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-navy-200 group-hover:text-navy-600 transition-colors" />
                </div>
              </Link>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/tjenester"
              className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:underline"
            >
              Se alle tjenester <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
