import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Search,
  CheckCircle,
  ShieldCheck,
  Star,
  ArrowRight,
  Users,
  Briefcase,
  TrendingUp,
  Award,
  FileText,
  MapPin,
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
    image: "/illustrations/blog-renovering.png",
  },
  {
    title: "Slik velger du riktig håndverker",
    excerpt: "Tips for å finne den beste fagpersonen til ditt prosjekt, og hva du bør se etter.",
    category: "Veiledning",
    image: "/illustrations/blog-velg-handverker.png",
  },
  {
    title: "Populære oppussingsprosjekter i 2025",
    excerpt: "Se hvilke prosjekter norske boligeiere prioriterer dette året.",
    category: "Trender",
    image: "/illustrations/blog-trender.png",
  },
];

const trustCards = [
  {
    illustration: "/icons/trust/verifiserte-bedrifter.svg",
    title: "Verifiserte fagfolk",
    text: "Alle bedrifter er verifisert med organisasjonsnummer. Du vet hvem du inviterer hjem.",
  },
  {
    illustration: "/icons/trust/ekte-anmeldelser.svg",
    title: "Ekte anmeldelser",
    text: "Les tilbakemeldinger fra ekte kunder. Se vurderinger og historikk før du velger.",
  },
  {
    illustration: "/icons/trust/gratis-a-bruke.svg",
    title: "Gratis og uforpliktende",
    text: "Det koster ingenting å legge ut en jobb. Du velger selv hvem du jobber med.",
  },
];

export default function Home() {
  return (
    <>
      {/* ─── Section 1: Hero ─── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FBF8F4] to-white">
        {/* Subtle decorative shapes */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-20 right-1/3 h-80 w-80 rounded-full bg-blue-100/40 blur-3xl" />
          <div className="absolute bottom-0 -left-20 h-64 w-64 rounded-full bg-plum-100/30 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: Content */}
            <RevealOnScroll direction="left">
              <h1 className="text-5xl font-extrabold tracking-tight text-blue-900 sm:text-6xl lg:text-7xl lg:leading-[1.05]">
                Finn den perfekte{" "}
                <span className="text-blue-700">fagpersonen</span> for jobben
              </h1>
              <p className="mt-6 max-w-lg text-xl text-foreground/60 leading-relaxed">
                Beskriv jobben du trenger hjelp med og motta anbud fra
                kvalifiserte håndverkere i ditt nærområde — helt gratis.
              </p>

              {/* Search bar */}
              <form action="/opprett-jobb" method="GET" className="mt-10 flex max-w-lg items-center gap-0 rounded-2xl border border-border bg-white py-2 pl-2 pr-2 shadow-xl shadow-black/8">
                <div className="flex flex-1 items-center gap-2.5 pl-4">
                  <Search className="size-4 shrink-0 text-foreground/60" />
                  <input
                    type="text"
                    name="beskrivelse"
                    placeholder="Hva trenger du hjelp med?"
                    className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/60"
                  />
                </div>
                <div className="hidden sm:flex items-center gap-2.5 border-l border-border pl-4 pr-3">
                  <MapPin className="size-4 shrink-0 text-foreground/60" />
                  <input
                    type="text"
                    name="sted"
                    placeholder="Postnr / Sted"
                    className="w-28 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/60"
                  />
                </div>
                <Button type="submit" variant="cta" size="sm" className="h-10 shrink-0 rounded-xl px-5 gap-1.5 text-sm">
                  <Search className="size-3.5" />
                  <span className="hidden sm:inline">Søk</span>
                </Button>
              </form>

              {/* Popular category pills */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {["Baderom", "Maling", "Elektriker", "Snekker", "Kjøkken", "Rørlegger"].map((cat) => (
                  <Link
                    key={cat}
                    href={`/opprett-jobb?kategori=${cat.toLowerCase()}`}
                    className="rounded-full border border-border bg-white px-5 py-2 text-sm font-medium text-foreground/70 transition-colors hover:border-primary hover:text-primary"
                  >
                    {cat}
                  </Link>
                ))}
              </div>

              {/* Trust stats */}
              <div className="mt-10 flex flex-wrap items-center gap-6 text-sm font-medium text-foreground/50">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-blue-700" />
                  <span>1 200+ verifiserte bedrifter</span>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="size-5 fill-blue-700 text-blue-700" />
                  <span>4.8 snittkarakter</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-5 text-blue-700" />
                  <span>Gratis å bruke</span>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right: Illustration */}
            <RevealOnScroll direction="right">
              <div className="hidden lg:flex items-center justify-center">
                <Image
                  src="/illustrations/hero-tools.svg"
                  alt="Verktøy og hus — hjemmeprosjekt-illustrasjon"
                  width={520}
                  height={520}
                  priority
                  className="w-full max-w-lg h-auto"
                />
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ─── Section 2: Trusted Partners ─── */}
      <section className="bg-blue-900">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-20 gap-y-8 sm:gap-x-28">
            {[
              { name: "Vipps", letter: "V" },
              { name: "Gjensidige", letter: "G" },
              { name: "DNB", letter: "DNB" },
              { name: "OBOS", letter: "O" },
              { name: "Norsk Eiendom", letter: "NE" },
            ].map((partner) => (
              <div key={partner.name} className="flex items-center gap-3 opacity-40 transition-all hover:opacity-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 font-bold text-accent-foreground text-base">
                  {partner.letter}
                </div>
                <span className="text-lg font-semibold tracking-tight text-white/80">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 3: Popular Categories ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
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
                  className="group flex flex-col items-center gap-4 rounded-xl border border-muted bg-white p-5 pt-6 pb-5 transition-all hover:border-primary/40 hover:shadow-md hover:bg-primary/[0.03] h-full"
                >
                  <CategoryIcon
                    slug={cat.slug}
                    name={cat.name}
                    size={200}
                    className="h-28 w-28"
                  />
                  <span className="flex items-center gap-1 text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {cat.name}
                    <ArrowRight className="size-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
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

      {/* ─── Section 4: How It Works ─── */}
      <section id="slik-fungerer-det" className="bg-white overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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
                icon: "/icons/how-it-works/step-1-beskriv.png",
                title: "Beskriv jobben",
                description: "Fortell oss hva du trenger hjelp med — det tar bare et par minutter.",
              },
              {
                icon: "/icons/how-it-works/step-2-anbud.png",
                title: "Motta anbud",
                description: "Kvalifiserte håndverkere sender deg anbud med pris og tidsestimat.",
              },
              {
                icon: "/icons/how-it-works/step-3-velg.png",
                title: "Velg og start",
                description: "Sammenlign tilbudene og velg håndverkeren som passer best.",
              },
            ].map((step, i) => (
              <StaggerChild key={step.title} className="relative flex flex-col items-center text-center px-4 md:px-8">
                {/* Connecting line between steps (desktop only) */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-10 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] border-t border-muted" />
                )}

                {/* Custom illustration with number badge */}
                <div className="relative mb-5">
                  <Image
                    src={step.icon}
                    alt={step.title}
                    width={80}
                    height={80}
                  />
                  <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-plum-500 text-[10px] font-bold text-white">
                    {i + 1}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-xs">
                  {step.description}
                </p>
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

      {/* ─── Section 5: Trust Cards ─── */}
      <section className="bg-secondary">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <RevealOnScroll className="text-center mb-12">
            <p className="text-sm font-semibold text-primary mb-2">
              Trygt valg
            </p>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Derfor velger tusenvis Taskly
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {trustCards.map((card) => (
              <StaggerChild key={card.title}>
                <div className="rounded-2xl border border-muted bg-white p-8 text-center transition-shadow hover:shadow-md">
                  <Image
                    src={card.illustration}
                    alt={card.title}
                    width={80}
                    height={80}
                    className="mx-auto mb-4 h-20 w-20"
                  />
                  <h3 className="text-lg font-bold text-foreground">{card.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {card.text}
                  </p>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 6: Reviews ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-14">
            <p className="text-sm font-semibold text-primary mb-2">
              Ekte tilbakemeldinger
            </p>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Tusenvis stoler på Taskly
            </h2>
            <div className="mt-4 flex items-center justify-center gap-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="size-5 fill-plum-500 text-plum-500"
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                4.8 av 5 — basert på 1 200+ anmeldelser
              </span>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <StaggerChild key={review.name}>
                <div className="rounded-2xl border border-muted bg-background p-7">
                  <span className="block text-5xl font-serif text-primary/10 leading-none select-none">
                    &ldquo;
                  </span>
                  <div className="flex gap-0.5 mb-3 -mt-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${
                          i < review.rating
                            ? "fill-plum-500 text-plum-500"
                            : "fill-muted text-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">
                    {review.text}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-primary">
                        {review.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{review.name}</p>
                        <p className="text-xs text-muted-foreground">{review.location}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white border border-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      {review.service}
                    </span>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 7: Mid-page Search CTA ─── */}
      <section className="bg-blue-50 border-y border-blue-100">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 text-center">
          <RevealOnScroll>
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Klar til å komme i gang?
            </h2>
            <p className="mt-3 text-muted-foreground">
              Beskriv jobben — det tar to minutter og er helt gratis.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <div className="relative flex-1 sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Hva trenger du hjelp med?"
                  className="h-12 w-full rounded-xl border border-blue-200 bg-white pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button variant="cta" size="lg" className="h-12 rounded-xl px-8">
                Kom i gang
              </Button>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Gratis &middot; Uforpliktende &middot; Svar innen 24 timer
            </p>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Section 8: Blog / Inspiration ─── */}
      <section className="bg-secondary">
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
              <Link
                href="/blogg"
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Vis alle artikler <ArrowRight className="size-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {blogPosts.map((post, i) => {
              const pillStyles = [
                "bg-plum-50 text-plum-600",
                "bg-blue-50 text-blue-700",
                "bg-muted text-foreground",
              ];
              return (
                <StaggerChild key={post.title}>
                  <article className="group overflow-hidden rounded-2xl border border-muted bg-white transition-shadow hover:shadow-lg cursor-pointer flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                    </div>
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

      {/* ─── Section 9: Business CTA ─── */}
      <section className="bg-blue-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <RevealOnScroll direction="left">
              <p className="text-sm font-semibold text-plum-400 mb-3">
                For fagfolk
              </p>
              <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl lg:leading-[1.1]">
                Er du håndverker?
              </h2>
              <p className="mt-5 text-lg text-white/80 max-w-md leading-relaxed">
                Registrer bedriften din på Taskly og få tilgang til hundrevis av
                nye oppdrag hver uke. Det er gratis å komme i gang.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button variant="cta" size="xl" asChild>
                  <Link href="/registrer-bedrift">Registrer bedrift gratis</Link>
                </Button>
                <Link
                  href="/for-bedrifter"
                  className="text-sm font-medium text-white/70 hover:text-white transition-colors flex items-center gap-1"
                >
                  Les mer om fordeler <ArrowRight className="size-3.5" />
                </Link>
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
                    <stat.icon className="size-5 text-plum-400 mb-3" />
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
