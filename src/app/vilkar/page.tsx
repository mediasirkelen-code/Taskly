import { PageHero } from "@/components/sections/page-hero";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

export const metadata = {
  title: "Vilkår | Taskly",
  description:
    "Les vilkårene og betingelsene for bruk av Taskly-plattformen.",
};

export default function VilkarPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <PageHero
        title="Vilkår for bruk"
        description="Les våre vilkår og betingelser for bruk av Taskly."
      />

      {/* ─── Content ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="mx-auto max-w-3xl space-y-8">
            {/* 1. Generelt */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                1. Generelt
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Disse vilkårene regulerer din bruk av Taskly-plattformen som
                drives av Taskly AS. Ved å opprette en konto eller bruke
                tjenesten aksepterer du disse vilkårene i sin helhet. Dersom du
                ikke godtar vilkårene, ber vi deg om å ikke bruke tjenesten.
                Vilkårene gjelder for alle brukere, inkludert privatpersoner og
                tjenesteytere.
              </p>
            </div>

            {/* 2. Bruk av tjenesten */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                2. Bruk av tjenesten
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Taskly er en plattform som kobler privatpersoner med
                kvalifiserte håndverkere og tjenesteytere. Vi er en
                formidlingstjeneste og er ikke part i avtalen mellom oppdragsgiver
                og tjenesteyter. Du forplikter deg til å bruke tjenesten i
                samsvar med gjeldende lover og forskrifter, og til å opptre
                ærlig og redelig i all kommunikasjon på plattformen.
              </p>
            </div>

            {/* 3. Registrering */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                3. Registrering
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                For å bruke Taskly må du opprette en konto med korrekt og
                fullstendig informasjon. Du er ansvarlig for å holde din
                kontoinformasjon oppdatert og for å beskytte ditt passord.
                Tjenesteytere må i tillegg oppgi gyldig organisasjonsnummer og
                dokumentere relevante kvalifikasjoner. Du må være minst 18 år
                for å opprette en konto.
              </p>
            </div>

            {/* 4. Ansvar */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                4. Ansvar
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Taskly er ikke ansvarlig for kvaliteten på arbeidet utført av
                tjenesteytere, og påtar seg ikke ansvar for eventuelle tvister
                mellom oppdragsgiver og tjenesteyter. Vi tilstreber at
                plattformen er tilgjengelig til enhver tid, men kan ikke
                garantere uavbrutt tilgang. Brukere er selv ansvarlige for
                innholdet de publiserer på plattformen.
              </p>
            </div>

            {/* 5. Betaling */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                5. Betaling
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Det er gratis for privatpersoner å legge ut oppdrag på Taskly.
                Tjenesteytere betaler et formidlingsgebyr i henhold til gjeldende
                prisliste. Alle priser oppgis inkludert merverdiavgift med
                mindre annet er spesifisert. Betaling håndteres gjennom vår
                sikre betalingsløsning, og vi forbeholder oss retten til å
                endre prisene med 30 dagers varsel.
              </p>
            </div>

            {/* 6. Opphør */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                6. Opphør
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Du kan når som helst slette din konto ved å kontakte oss. Taskly
                forbeholder seg retten til å suspendere eller avslutte kontoer
                som bryter disse vilkårene, uten forvarsel. Ved opphør vil dine
                personopplysninger bli behandlet i samsvar med vår
                personvernerklæring. Utestående betalingsforpliktelser vil bestå
                etter at kontoen er avsluttet.
              </p>
            </div>

            {/* 7. Endringer */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                7. Endringer
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Taskly forbeholder seg retten til å endre disse vilkårene.
                Vesentlige endringer vil bli varslet via e-post eller på
                plattformen minst 30 dager før de trer i kraft. Fortsatt bruk
                av tjenesten etter at endringene er trådt i kraft, innebærer at
                du godtar de oppdaterte vilkårene.
              </p>
            </div>

            {/* 8. Kontakt */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                8. Kontakt
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Har du spørsmål om disse vilkårene, kan du kontakte oss
                på{" "}
                <a
                  href="mailto:kontakt@taskly.no"
                  className="text-primary underline hover:text-primary/80"
                >
                  kontakt@taskly.no
                </a>
                . Vi svarer normalt innen 2-3 virkedager.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
