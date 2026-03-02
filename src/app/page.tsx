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

const popularCategories = [
  { name: "Baderom", icon: "/icons/categories/baderom.png", slug: "baderom" },
  { name: "Kjøkken", icon: "/icons/categories/kjokken.png", slug: "kjokken" },
  { name: "Maling", icon: "/icons/categories/maling.png", slug: "maling" },
  { name: "Elektriker", icon: "/icons/categories/elektriker.png", slug: "elektriker" },
  { name: "Rørlegger", icon: "/icons/categories/rorlegger.png", slug: "rorlegger" },
  { name: "Snekker", icon: "/icons/categories/snekker.png", slug: "snekker" },
  { name: "Gulvlegging", icon: "/icons/categories/gulvlegging.png", slug: "gulvlegging" },
  { name: "Hagearbeid", icon: "/icons/categories/hagearbeid.png", slug: "hagearbeid" },
];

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
            <div>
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
            </div>

            {/* Hero image */}
            <div className="hidden lg:block">
              <Image
                src="/images/hero-tools-mandala.png"
                alt="Hus omgitt av håndverksverktøy i papirklipp-stil"
                width={600}
                height={400}
                className="object-contain drop-shadow-2xl"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 2: Popular Categories ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {popularCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/opprett-jobb?kategori=${cat.slug}`}
                className="group flex flex-col items-center gap-3 rounded-xl border border-sand-200 bg-white p-6 transition-all hover:border-primary/40 hover:shadow-md"
              >
                <Image
                  src={cat.icon}
                  alt={cat.name}
                  width={96}
                  height={96}
                  className="h-24 w-24"
                />
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>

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

      {/* ─── Section 3: How It Works — Zigzag Storytelling ─── */}
      <section id="slik-fungerer-det" className="bg-sand-100 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-2">
              Enklere enn du tror
            </p>
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Slik fungerer det
            </h2>
          </div>

          <div className="mx-auto max-w-3xl space-y-10">
            {/* Step 1 */}
            <div className="relative rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-sand-200">
              <div className="flex items-start gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-white shadow-md">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Beskriv jobben</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">
                    Fortell oss hva du trenger hjelp med — det tar bare et par
                    minutter. Legg gjerne ved bilder for et bedre tilbud.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Helt gratis å legge ut
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Ingen forpliktelser
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-sand-200">
              <div className="flex items-start gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracotta-500 text-base font-bold text-white shadow-md">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Motta anbud</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">
                    Kvalifiserte håndverkere i ditt nærområde sender deg anbud
                    med pris, beskrivelse og tidsestimat.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Vanligvis 2–5 anbud innen 24 timer
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Se priser, profiler og anmeldelser
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-2xl bg-white p-6 sm:p-8 shadow-sm border border-sand-200">
              <div className="flex items-start gap-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-white shadow-md">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">Velg og start</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">
                    Sammenlign tilbudene, les anmeldelser fra andre kunder, og
                    velg den håndverkeren som passer best for deg.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Du bestemmer hvem du vil jobbe med
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="size-4 text-primary shrink-0" />
                      Trygg betaling gjennom plattformen
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 text-center">
            <Button variant="cta" size="xl" asChild>
              <Link href="/opprett-jobb">Legg ut jobb gratis</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ─── Section 4: Find Business ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20 text-center">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
            Finn en spesifikk bedrift
          </h2>
          <p className="mt-2 text-muted-foreground">
            Søk etter bedriftsnavn eller tjeneste i ditt område
          </p>

          <div className="mt-8 rounded-2xl bg-sand-50 p-2 border border-sand-200">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Bedriftsnavn eller tjeneste"
                  className="h-12 w-full rounded-xl bg-white pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="relative flex-1 sm:max-w-[200px]">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Sted / Postnr"
                  className="h-12 w-full rounded-xl bg-white pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button size="lg" className="h-12 rounded-xl px-8">
                <Search className="size-4" />
                Søk
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 5: Reviews ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Hva kundene sier
            </h2>
            <p className="mt-2 text-muted-foreground">
              Tusenvis av fornøyde kunder har brukt Taskly
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <div
                key={review.name}
                className="rounded-xl border border-sand-200 bg-white p-6"
              >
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
                  <div>
                    <p className="text-sm font-medium text-foreground">{review.name}</p>
                    <p className="text-xs text-muted-foreground">{review.location}</p>
                  </div>
                  <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-muted-foreground">
                    {review.service}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 6: Trust Section ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Derfor velger folk Taskly
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: "Trygge og verifiserte",
                description:
                  "Alle bedrifter er verifisert med organisasjonsnummer. Du kan stole på at du finner seriøse fagfolk.",
              },
              {
                icon: MessageSquareHeart,
                title: "Ekte anmeldelser",
                description:
                  "Les anmeldelser fra andre kunder og sammenlign tilbud for å finne den rette for deg.",
              },
              {
                icon: Banknote,
                title: "Helt gratis å bruke",
                description:
                  "Det koster ingenting å legge ut en jobb og motta anbud. Du betaler kun for arbeidet.",
              },
            ].map((feature) => (
              <div key={feature.title} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-50">
                  <feature.icon className="size-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 7: Inspiration / Blog ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                Inspirasjon og tips
              </h2>
              <p className="mt-2 text-muted-foreground">
                Nyttige artikler for ditt neste prosjekt
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {blogPosts.map((post) => (
              <article
                key={post.title}
                className="group overflow-hidden rounded-xl border border-sand-200 bg-white transition-shadow hover:shadow-md"
              >
                {/* Gradient placeholder for blog image */}
                <div className="h-44 bg-gradient-to-br from-teal-100 to-teal-50" />
                <div className="p-5">
                  <span className="text-xs font-medium text-primary">{post.category}</span>
                  <h3 className="mt-1 text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 8: Business CTA ─── */}
      <section className="bg-teal-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">
                Er du håndverker?
              </h2>
              <p className="mt-4 text-lg text-white/70 max-w-md">
                Registrer bedriften din på Taskly og få tilgang til hundrevis av
                nye oppdrag hver uke. Det er gratis å komme i gang.
              </p>
              <div className="mt-8">
                <Button variant="cta" size="xl" asChild>
                  <Link href="/registrer-bedrift">Registrer bedrift gratis</Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "1 000+", label: "Registrerte bedrifter", icon: Briefcase },
                { value: "500+", label: "Nye jobber per uke", icon: TrendingUp },
                { value: "4.8", label: "Snittkarakter", icon: Award },
                { value: "Gratis", label: "Å komme i gang", icon: CheckCircle },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-5"
                >
                  <stat.icon className="size-5 text-terracotta-400 mb-2" />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-white/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
