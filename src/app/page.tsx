import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Search,
  MapPin,
  CheckCircle,
  ShieldCheck,
  MessageSquareHeart,
  Banknote,
  Star,
  ArrowRight,
  Users,
  Briefcase,
  TrendingUp,
  Award,
} from "lucide-react";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

import { allCategories } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";

const popularCategories = allCategories.filter((c) =>
  ["baderom", "kjokken", "maling", "elektriker", "rorlegger", "snekker", "gulvlegging", "hagearbeid"].includes(c.slug)
);

const quickPills = [
  "Baderom",
  "Maling",
  "Elektriker",
  "Snekker",
  "Kjøkken",
  "Rørlegger",
];

const reviews = [
  {
    name: "Marte Eriksen",
    location: "Oslo",
    rating: 5,
    text: "Fikk tre anbud innen to timer. Veldig fornøyd med håndverkeren vi valgte — jobben ble gjort raskere enn forventet.",
    service: "Baderomsrenovering",
  },
  {
    name: "Lars Johansen",
    location: "Bergen",
    rating: 5,
    text: "Enkel prosess fra start til slutt. Taskly gjorde det trygt å finne en god elektriker til et stort prosjekt.",
    service: "Elektriker",
  },
  {
    name: "Ingrid Solberg",
    location: "Trondheim",
    rating: 4,
    text: "Vi brukte Taskly for å male hele huset utvendig. Prisene vi fikk var betydelig lavere enn det vi forventet.",
    service: "Utvendig maling",
  },
];

const blogPosts = [
  {
    title: "5 ting du bør vite før du renoverer badet",
    excerpt: "En komplett guide til baderomsrenovering — fra planlegging til ferdig resultat.",
    category: "Oppussing",
  },
  {
    title: "Slik velger du riktig håndverker",
    excerpt: "Tips for å finne den beste fagpersonen til ditt prosjekt, og hva du bør se etter.",
    category: "Veiledning",
  },
  {
    title: "Populære oppussingsprosjekter i 2025",
    excerpt: "Se hvilke prosjekter norske boligeiere prioriterer dette året.",
    category: "Trender",
  },
];

export default function Home() {
  return (
    <>
      {/* ─── Section 1: Hero ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <RevealOnScroll direction="left">
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                Finn den perfekte{" "}
                <span className="text-primary">fagpersonen</span> for jobben
              </h1>
              <p className="mt-5 text-lg text-muted-foreground max-w-lg">
                Beskriv jobben du trenger hjelp med og motta anbud fra
                kvalifiserte håndverkere i ditt nærområde — helt gratis.
              </p>

              {/* Composite search bar */}
              <div className="mt-8 rounded-2xl bg-white p-2 shadow-lg border border-sand-200">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Hva trenger du hjelp med?"
                      className="h-12 w-full rounded-xl bg-sand-50 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="relative flex-1 sm:max-w-[200px]">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Postnr / Sted"
                      className="h-12 w-full rounded-xl bg-sand-50 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <Button variant="cta" size="lg" className="h-12 rounded-xl px-8">
                    <Search className="size-4" />
                    Søk
                  </Button>
                </div>
              </div>

              {/* Quick pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {quickPills.map((pill) => (
                  <Link
                    key={pill}
                    href={`/opprett-jobb?kategori=${pill.toLowerCase()}`}
                    className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
                  >
                    {pill}
                  </Link>
                ))}
              </div>

              {/* Trust strip */}
              <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CheckCircle className="size-4 text-primary" />
                  Gratis og uforpliktende
                </span>
                <span className="flex items-center gap-2">
                  <Users className="size-4 text-primary" />
                  1 000+ fagfolk
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" />
                  Verifiserte bedrifter
                </span>
              </div>
            </RevealOnScroll>

            {/* Hero image */}
            <RevealOnScroll direction="right" className="hidden lg:block">
              <Image
                src="/images/hero-tools-mandala.png"
                alt="Hus omgitt av håndverksverktøy i papirklipp-stil"
                width={600}
                height={400}
                className="object-contain drop-shadow-2xl"
                priority
              />
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Section 2: Popular Categories ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <RevealOnScroll>
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                  Populære tjenester
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Utforsk de mest etterspurte kategoriene
                </p>
              </div>
              <Link
                href="/tjenester"
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Se alle <ArrowRight className="size-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {popularCategories.map((cat) => (
              <StaggerChild key={cat.slug}>
                <Link
                  href={`/opprett-jobb?kategori=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-sand-200 bg-white p-6 transition-all hover:border-primary/40 hover:shadow-md h-full"
                >
                  <CategoryIcon
                    slug={cat.slug}
                    name={cat.name}
                    size={96}
                    className="h-24 w-24"
                  />
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {cat.name}
                  </span>
                </Link>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/tjenester"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Se alle kategorier <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section 3: How It Works — Horizontal Steps ─── */}
      <section id="slik-fungerer-det" className="bg-sand-100 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-sm font-semibold text-primary mb-2">
              Enklere enn du tror
            </p>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Slik fungerer det
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3 md:gap-0">
            {[
              {
                num: "01",
                title: "Beskriv jobben",
                description: "Fortell oss hva du trenger hjelp med — det tar bare et par minutter.",
                bullets: ["Helt gratis å legge ut", "Ingen forpliktelser"],
                accent: "bg-primary",
              },
              {
                num: "02",
                title: "Motta anbud",
                description: "Kvalifiserte håndverkere sender deg anbud med pris og tidsestimat.",
                bullets: ["2–5 anbud innen 24 timer", "Se profiler og anmeldelser"],
                accent: "bg-terracotta-500",
              },
              {
                num: "03",
                title: "Velg og start",
                description: "Sammenlign tilbudene og velg håndverkeren som passer best.",
                bullets: ["Du bestemmer hvem du jobber med", "Trygg betaling via plattformen"],
                accent: "bg-primary",
              },
            ].map((step, i) => (
              <StaggerChild key={step.num} className="relative flex flex-col items-center text-center px-4 md:px-8">
                {/* Connecting line between steps (desktop only) */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 left-[calc(50%+2rem)] w-[calc(100%-4rem)] border-t-2 border-dashed border-sand-200" />
                )}

                {/* Large watermark number */}
                <span className="text-[5rem] font-extrabold leading-none text-primary/[0.06] select-none">
                  {step.num}
                </span>

                {/* Step number pill */}
                <div className={`-mt-8 mb-4 flex h-10 w-10 items-center justify-center rounded-full ${step.accent} text-sm font-bold text-white shadow-md relative z-10`}>
                  {i + 1}
                </div>

                <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {step.description}
                </p>

                <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  {step.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2 justify-center">
                      <CheckCircle className="size-3.5 text-primary shrink-0" />
                      {bullet}
                    </li>
                  ))}
                </ul>
              </StaggerChild>
            ))}
          </StaggerChildren>

          <RevealOnScroll className="mt-16 text-center">
            <Button variant="cta" size="xl" asChild>
              <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Section 4: Social Proof — Reviews + Trust Merged ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">
              Ekte tilbakemeldinger
            </p>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Tusenvis stoler på Taskly
            </h2>
          </RevealOnScroll>

          <div className="grid gap-8 lg:grid-cols-5">
            {/* Featured testimonial spotlight */}
            <RevealOnScroll direction="left" className="lg:col-span-3">
              <div className="rounded-2xl bg-sand-50 border border-sand-200 p-8 sm:p-10 flex flex-col justify-between h-full">
                <div>
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="size-5 fill-terracotta-500 text-terracotta-500"
                      />
                    ))}
                  </div>
                  <blockquote className="text-xl sm:text-2xl font-medium text-foreground leading-relaxed">
                    &ldquo;{reviews[0].text}&rdquo;
                  </blockquote>
                </div>
                <div className="mt-8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                      {reviews[0].name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{reviews[0].name}</p>
                      <p className="text-xs text-muted-foreground">{reviews[0].location}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white border border-sand-200 px-3 py-1 text-xs font-medium text-muted-foreground">
                    {reviews[0].service}
                  </span>
                </div>
              </div>
            </RevealOnScroll>

            {/* Trust metrics sidebar */}
            <StaggerChildren className="lg:col-span-2 flex flex-col gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Verifiserte bedrifter",
                  description: "Alle er verifisert med organisasjonsnummer",
                },
                {
                  icon: MessageSquareHeart,
                  title: "Ekte anmeldelser",
                  description: "Les tilbakemeldinger fra andre kunder",
                },
                {
                  icon: Banknote,
                  title: "Helt gratis å bruke",
                  description: "Du betaler kun for selve arbeidet",
                },
              ].map((feature) => (
                <StaggerChild key={feature.title}>
                  <div className="flex items-start gap-4 rounded-xl border border-sand-200 bg-sand-50 p-5 transition-colors hover:border-primary/20">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-50">
                      <feature.icon className="size-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{feature.title}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </StaggerChild>
              ))}
            </StaggerChildren>
          </div>

          {/* Remaining reviews */}
          <StaggerChildren className="mt-8 grid gap-6 md:grid-cols-2">
            {reviews.slice(1).map((review) => (
              <StaggerChild key={review.name}>
                <div className="rounded-xl border border-sand-200 bg-sand-50 p-6">
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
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
                  <p className="text-sm text-foreground leading-relaxed">
                    &ldquo;{review.text}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-primary">
                        {review.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{review.name}</p>
                        <p className="text-xs text-muted-foreground">{review.location}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white border border-sand-200 px-3 py-1 text-xs font-medium text-muted-foreground">
                      {review.service}
                    </span>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 5: Inspiration / Blog — Editorial Grid ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-sm font-semibold text-primary mb-2">
                  Kunnskap
                </p>
                <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                  Inspirasjon og tips
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Nyttige artikler for ditt neste prosjekt
                </p>
              </div>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-2">
            {/* Featured large article */}
            <StaggerChild className="row-span-2">
              <article className="group overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow hover:shadow-lg cursor-pointer h-full">
                <div className="h-56 sm:h-72 bg-gradient-to-br from-teal-200 via-teal-100 to-teal-50" />
                <div className="p-6 sm:p-8">
                  <span className="inline-block rounded-full bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-600">
                    {blogPosts[0].category}
                  </span>
                  <h3 className="mt-3 text-xl sm:text-2xl font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {blogPosts[0].title}
                  </h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {blogPosts[0].excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Les mer <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </article>
            </StaggerChild>

            {/* Smaller stacked articles */}
            {blogPosts.slice(1).map((post, i) => {
              const gradients = [
                "from-terracotta-100 via-terracotta-50 to-sand-50",
                "from-sand-200 via-teal-50 to-sand-50",
              ];
              const pillStyles = [
                "bg-teal-50 text-teal-700",
                "bg-sand-200 text-foreground",
              ];
              return (
                <StaggerChild key={post.title}>
                  <article className="group overflow-hidden rounded-2xl border border-sand-200 bg-white transition-shadow hover:shadow-lg cursor-pointer flex flex-col h-full">
                    <div className={`h-36 bg-gradient-to-br ${gradients[i]}`} />
                    <div className="p-5 flex-1 flex flex-col">
                      <span className={`inline-block self-start rounded-full px-3 py-1 text-xs font-semibold ${pillStyles[i]}`}>
                        {post.category}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-foreground group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2 flex-1">
                        {post.excerpt}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                        Les mer <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </article>
                </StaggerChild>
              );
            })}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 6: Business CTA ─── */}
      <section className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <RevealOnScroll direction="left">
              <p className="text-sm font-semibold text-terracotta-400 mb-3">
                For fagfolk
              </p>
              <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl lg:leading-[1.1]">
                Er du håndverker?
              </h2>
              <p className="mt-5 text-lg text-white/70 max-w-md leading-relaxed">
                Registrer bedriften din på Taskly og få tilgang til hundrevis av
                nye oppdrag hver uke. Det er gratis å komme i gang.
              </p>
              <div className="mt-10">
                <Button variant="cta" size="xl" asChild>
                  <Link href="/registrer-bedrift">Registrer bedrift gratis</Link>
                </Button>
              </div>
            </RevealOnScroll>

            <StaggerChildren className="grid grid-cols-2 gap-5">
              {[
                { value: "1 000+", label: "Registrerte bedrifter", icon: Briefcase },
                { value: "500+", label: "Nye jobber per uke", icon: TrendingUp },
                { value: "4.8", label: "Snittkarakter", icon: Award },
                { value: "Gratis", label: "Å komme i gang", icon: CheckCircle },
              ].map((stat) => (
                <StaggerChild key={stat.label}>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
                    <stat.icon className="size-5 text-terracotta-400 mb-3" />
                    <p className="text-3xl font-extrabold tracking-tight">{stat.value}</p>
                    <p className="mt-1 text-sm text-white/50">{stat.label}</p>
                  </div>
                </StaggerChild>
              ))}
            </StaggerChildren>
          </div>
        </div>
      </section>
    </>
  );
}
