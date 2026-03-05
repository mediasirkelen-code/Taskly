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
import { HeroRotatingWord } from "@/components/hero-rotating-word";
import { CornerFlag } from "@/components/ui/corner-flag";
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
      <section className="relative overflow-hidden bg-navy-950 pb-[70px]">
        {/* Background image */}
        <Image
          src="/illustrations/hero-tools-v2.png"
          alt=""
          fill
          priority
          className="object-cover pointer-events-none"
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-navy-950/65 pointer-events-none" />

        <div className="relative mx-auto max-w-4xl px-4 pt-32 pb-14 sm:px-6 sm:pt-40 sm:pb-16 lg:px-8 lg:pt-44 lg:pb-20 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl lg:leading-[1.05]">
            Finn den perfekte{" "}
            <HeroRotatingWord />
            {" "}for jobben
          </h1>
          <p className="mt-5 mx-auto max-w-2xl text-xl text-navy-200 leading-relaxed">
            Beskriv jobben du trenger hjelp med og motta anbud fra
            kvalifiserte håndverkere i ditt nærområde — helt gratis.
          </p>

          {/* Search bar */}
          <form
            action="/opprett-jobb"
            method="GET"
            className="mt-8 mx-auto flex max-w-xl items-center gap-0 rounded-[14px] bg-white p-2 shadow-2xl shadow-black/20"
          >
            <div className="flex flex-1 items-center gap-2.5 pl-4">
              <Search className="size-5 shrink-0 text-muted-navy" />
              <input
                type="text"
                name="beskrivelse"
                placeholder="Hva trenger du hjelp med?"
                className="w-full bg-transparent text-base text-navy-950 outline-none placeholder:text-muted-navy"
              />
            </div>
            <Button
              type="submit"
              className="h-11 shrink-0 rounded-[10px] px-6 bg-coral-600 text-white font-bold hover:bg-coral-500 shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
            >
              <Search className="size-4" />
              <span className="hidden sm:inline">Søk</span>
            </Button>
          </form>

          {/* Category pills */}
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {["Baderom", "Maling", "Elektriker", "Snekker", "Kjøkken", "Rørlegger", "Gulvlegging", "Flislegging", "Takarbeid", "Hagearbeid", "Vinduer", "Fasade"].map((cat) => (
              <Link
                key={cat}
                href={`/opprett-jobb?kategori=${cat.toLowerCase()}`}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-lg font-bold text-navy-200 transition-colors hover:bg-coral-600 hover:border-coral-600 hover:text-white"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Curved cream transition */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-cream rounded-t-[32px]" />
      </section>

      {/* ─── Section 2: Trusted Partners ─── */}
      <section className="bg-cream border-b border-sandstone">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-y-8">
            {[
              { name: "Vipps", src: "/logos/partners/vipps.svg", width: 90, height: 30 },
              { name: "Gjensidige", src: "/logos/partners/gjensidige.svg", width: 140, height: 30 },
              { name: "DNB", src: "/logos/partners/dnb.svg", width: 80, height: 30 },
              { name: "OBOS", src: "/logos/partners/obos.svg", width: 95, height: 30 },
              { name: "Norsk Eiendom", src: "/logos/partners/norsk-eiendom.svg", width: 160, height: 30 },
            ].map((partner) => (
              <div key={partner.name} className="opacity-40 transition-opacity hover:opacity-100">
                <Image
                  src={partner.src}
                  alt={partner.name}
                  width={partner.width}
                  height={partner.height}
                  className="h-7 w-auto"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 3: Popular Categories ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <RevealOnScroll>
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold text-navy-950 sm:text-3xl">
                  Populære tjenester
                </h2>
                <p className="mt-2 text-muted-navy">
                  Utforsk de mest etterspurte kategoriene
                </p>
              </div>
              <Link
                href="/tjenester"
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-coral-600 hover:underline"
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
                  className="group flex flex-col items-center gap-4 rounded-[14px] border border-sandstone bg-white p-5 pt-6 pb-5 transition-all hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10 h-full"
                >
                  <CategoryIcon
                    slug={cat.slug}
                    name={cat.name}
                    size={200}
                    className="h-36 w-36"
                  />
                  <span className="flex items-center gap-1 text-base font-semibold text-navy-950 group-hover:text-coral-600 transition-colors">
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
              className="inline-flex items-center gap-1 text-sm font-medium text-coral-600 hover:underline"
            >
              Se alle kategorier <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section 4: How It Works ─── */}
      <section id="slik-fungerer-det" className="bg-cream overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <RevealOnScroll className="text-center mb-16">
            <p className="text-sm font-semibold text-coral-600 mb-2">
              Enklere enn du tror
            </p>
            <h2 className="text-3xl font-bold text-navy-950 sm:text-4xl">
              Slik fungerer det
            </h2>
          </RevealOnScroll>

          <div className="rounded-[18px] bg-white p-8 md:p-12 border border-sandstone">
            <StaggerChildren className="grid gap-6 md:grid-cols-3 md:gap-0">
              {[
                {
                  icon: "/illustrations/step-describe-job.png",
                  title: "Beskriv jobben",
                  description: "Fortell oss hva du trenger hjelp med — det tar bare et par minutter.",
                  circleBg: "bg-navy-950",
                },
                {
                  icon: "/illustrations/step-receive-offers.png",
                  title: "Motta anbud",
                  description: "Kvalifiserte håndverkere sender deg anbud med pris og tidsestimat.",
                  circleBg: "bg-navy-600",
                },
                {
                  icon: "/illustrations/step-compare-choose.png",
                  title: "Velg og start",
                  description: "Sammenlign tilbudene og velg håndverkeren som passer best.",
                  circleBg: "bg-coral-600",
                },
              ].map((step, i) => (
                <StaggerChild key={step.title} className="relative flex flex-col items-center text-center px-4 md:px-8">
                  {/* Connecting line between steps (desktop only) */}
                  {i < 2 && (
                    <div className="hidden md:block absolute top-10 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] border-t border-sandstone" />
                  )}

                  {/* Custom illustration with number badge */}
                  <div className="relative mb-5">
                    <Image
                      src={step.icon}
                      alt={step.title}
                      width={160}
                      height={160}
                      className="h-32 w-32 md:h-40 md:w-40"
                    />
                    <div className={`absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full ${step.circleBg} text-xs font-bold text-white`}>
                      {i + 1}
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-navy-950">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-navy leading-relaxed max-w-xs">
                    {step.description}
                  </p>
                </StaggerChild>
              ))}
            </StaggerChildren>
          </div>

          <RevealOnScroll className="mt-16 text-center">
            <Button
              variant="cta"
              size="xl"
              asChild
              className="bg-coral-600 hover:bg-coral-500 focus-visible:ring-coral-600/50 shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
            >
              <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
            </Button>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Section 5: Trust Cards ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <RevealOnScroll className="text-center mb-12">
            <p className="text-sm font-semibold text-coral-600 mb-2">
              Trygt valg
            </p>
            <h2 className="text-3xl font-bold text-navy-950 sm:text-4xl">
              Derfor velger tusenvis Taskly
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {trustCards.map((card) => (
              <StaggerChild key={card.title}>
                <div className="relative overflow-hidden rounded-[14px] border border-sandstone bg-white p-8 text-center transition-all hover:border-coral-600/40 hover:shadow-md hover:shadow-coral-600/10">
                  <CornerFlag size="sm" />
                  <Image
                    src={card.illustration}
                    alt={card.title}
                    width={80}
                    height={80}
                    className="mx-auto mb-4 h-20 w-20"
                  />
                  <h3 className="text-lg font-bold text-navy-950">{card.title}</h3>
                  <p className="mt-2 text-sm text-muted-navy leading-relaxed">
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
            <p className="text-sm font-semibold text-coral-600 mb-2">
              Ekte tilbakemeldinger
            </p>
            <h2 className="text-3xl font-bold text-navy-950 sm:text-4xl">
              Tusenvis stoler på Taskly
            </h2>
            <div className="mt-4 flex items-center justify-center gap-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="size-5 fill-coral-600 text-coral-600"
                  />
                ))}
              </div>
              <span className="text-sm text-muted-navy">
                4.8 av 5 — basert på 1 200+ anmeldelser
              </span>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <StaggerChild key={review.name}>
                <div className="rounded-[14px] border border-sandstone bg-cream p-7">
                  <span className="block text-5xl font-serif text-navy-950/10 leading-none select-none">
                    &ldquo;
                  </span>
                  <div className="flex gap-0.5 mb-3 -mt-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${
                          i < review.rating
                            ? "fill-coral-600 text-coral-600"
                            : "fill-sandstone text-sandstone"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-navy-800 leading-relaxed">
                    {review.text}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-coral-100 text-xs font-bold text-coral-600">
                        {review.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-950">{review.name}</p>
                        <p className="text-xs text-muted-navy">{review.location}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white border border-sandstone px-3 py-1 text-xs font-medium text-muted-navy">
                      {review.service}
                    </span>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 7: Mid-page CTA ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="relative overflow-hidden rounded-[18px] bg-navy-950 px-8 py-14 sm:px-14 text-center">
              {/* Subtle coral glow */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-coral-600/10 blur-3xl" aria-hidden="true" />

              <h2 className="relative text-2xl font-bold text-white sm:text-3xl">
                Klar til å komme i gang?
              </h2>
              <p className="relative mt-3 text-navy-200">
                Beskriv jobben — det tar to minutter og er helt gratis.
              </p>

              <div className="relative mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                <div className="relative flex-1 sm:max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-navy" />
                  <input
                    type="text"
                    placeholder="Hva trenger du hjelp med?"
                    className="h-12 w-full rounded-[10px] border-0 bg-white pl-10 pr-4 text-sm text-navy-950 outline-none placeholder:text-muted-navy focus:ring-2 focus:ring-coral-600/30"
                  />
                </div>
                <Button
                  className="h-12 rounded-[10px] px-8 bg-coral-600 text-white font-bold hover:bg-coral-500 shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
                >
                  Kom i gang
                </Button>
              </div>

              <p className="relative mt-4 text-xs text-navy-400">
                Gratis &middot; Uforpliktende &middot; Svar innen 24 timer
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ─── Section 8: Blog / Inspiration ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll>
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-sm font-semibold text-coral-600 mb-2">
                  Kunnskap
                </p>
                <h2 className="text-3xl font-bold text-navy-950 sm:text-4xl">
                  Inspirasjon og tips
                </h2>
                <p className="mt-2 text-muted-navy">
                  Nyttige artikler for ditt neste prosjekt
                </p>
              </div>
              <Link
                href="/blogg"
                className="hidden sm:flex items-center gap-1 text-sm font-medium text-coral-600 hover:underline"
              >
                Vis alle artikler <ArrowRight className="size-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <StaggerChildren className="grid gap-6 md:grid-cols-3">
            {blogPosts.map((post) => (
              <StaggerChild key={post.title}>
                <article className="group overflow-hidden rounded-[14px] border border-sandstone bg-white transition-all hover:border-coral-600/40 hover:shadow-lg cursor-pointer flex flex-col h-full">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="inline-block self-start rounded-full bg-coral-100 px-3 py-1 text-xs font-semibold text-coral-600">
                      {post.category}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-navy-950 group-hover:text-coral-600 transition-colors">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-navy line-clamp-2 flex-1">
                      {post.excerpt}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-coral-600">
                      Les mer <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </article>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>

      {/* ─── Section 9: Business CTA ─── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="overflow-hidden rounded-[18px] bg-gradient-to-br from-navy-950 to-navy-800 text-white">
            <div className="grid items-center gap-12 p-10 sm:p-14 lg:grid-cols-2 lg:gap-16">
              <RevealOnScroll direction="left">
                <p className="text-sm font-semibold text-coral-500 mb-3">
                  For fagfolk
                </p>
                <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl lg:leading-[1.1]">
                  Er du håndverker?
                </h2>
                <p className="mt-5 text-lg text-navy-200 max-w-md leading-relaxed">
                  Registrer bedriften din på Taskly og få tilgang til hundrevis av
                  nye oppdrag hver uke. Det er gratis å komme i gang.
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <Button
                    size="xl"
                    asChild
                    className="bg-coral-600 text-white font-bold hover:bg-coral-500 rounded-[10px] shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
                  >
                    <Link href="/registrer-bedrift">Registrer bedrift gratis</Link>
                  </Button>
                  <Link
                    href="/for-bedrifter"
                    className="text-sm font-medium text-navy-200 hover:text-white transition-colors flex items-center gap-1"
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
                    <div className="rounded-[14px] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
                      <stat.icon className="size-5 text-coral-500 mb-3" />
                      <p className="text-3xl font-extrabold tracking-tight text-coral-600">{stat.value}</p>
                      <p className="mt-1 text-sm text-navy-400">{stat.label}</p>
                    </div>
                  </StaggerChild>
                ))}
              </StaggerChildren>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
