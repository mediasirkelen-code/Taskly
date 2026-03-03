import { PageHero } from "@/components/sections/page-hero";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

export const metadata = {
  title: "Personvern | Taskly",
  description:
    "Les om hvordan Taskly behandler dine personopplysninger og ivaretar ditt personvern.",
};

export default function PersonvernPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <PageHero
        title="Personvern"
        description="Slik behandler vi dine personopplysninger."
      />

      {/* ─── Content ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="mx-auto max-w-3xl space-y-8">
            {/* 1. Innledning */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                1. Innledning
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Taskly AS (&quot;vi&quot;, &quot;oss&quot;, &quot;vår&quot;) er
                behandlingsansvarlig for personopplysningene vi samler inn
                gjennom vår plattform. Vi er forpliktet til å beskytte ditt
                personvern og behandle dine personopplysninger i samsvar med
                personopplysningsloven og EUs personvernforordning (GDPR). Denne
                personvernerklæringen forklarer hvordan vi samler inn, bruker,
                lagrer og beskytter dine personopplysninger.
              </p>
            </div>

            {/* 2. Hvilke opplysninger vi samler inn */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                2. Hvilke opplysninger vi samler inn
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi samler inn opplysninger som du gir oss direkte, inkludert
                navn, e-postadresse, telefonnummer, adresse og
                betalingsinformasjon. I tillegg samler vi inn tekniske data som
                IP-adresse, nettlesertype, enhetsinformasjon og
                bruksmønster&nbsp;for å forbedre tjenesten vår. For
                tjenesteytere samler vi også inn informasjon om kvalifikasjoner,
                erfaring og organisasjonsnummer.
              </p>
            </div>

            {/* 3. Hvordan vi bruker opplysningene */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                3. Hvordan vi bruker opplysningene
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Dine personopplysninger brukes til å levere og forbedre våre
                tjenester, behandle betalinger, kommunisere med deg om din
                konto og oppdrag, samt for å oppfylle våre juridiske
                forpliktelser. Vi kan også bruke anonymiserte data til
                statistikk og analyse for å videreutvikle plattformen.
              </p>
            </div>

            {/* 4. Deling av opplysninger */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                4. Deling av opplysninger
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi deler kun dine personopplysninger med tredjeparter når det er
                nødvendig for å levere tjenesten, for eksempel med håndverkere
                du velger å kontakte, betalingsleverandører og
                IT-tjenesteleverandører. Vi selger aldri dine
                personopplysninger til tredjeparter. Alle våre
                underleverandører er bundet av databehandleravtaler som sikrer
                at dine opplysninger behandles forsvarlig.
              </p>
            </div>

            {/* 5. Dine rettigheter */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                5. Dine rettigheter
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                I henhold til GDPR har du rett til innsyn i dine
                personopplysninger, rett til å kreve retting eller sletting,
                rett til å begrense behandlingen, rett til dataportabilitet, og
                rett til å protestere mot behandlingen. Du har også rett til å
                trekke tilbake et eventuelt samtykke når som helst. For å utøve
                dine rettigheter kan du kontakte oss på e-postadressen nedenfor.
              </p>
            </div>

            {/* 6. Informasjonskapsler (cookies) */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                6. Informasjonskapsler (cookies)
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi bruker informasjonskapsler for å sikre at nettsiden fungerer
                som den skal, for å analysere trafikk og for å tilpasse
                innholdet til deg. Nødvendige informasjonskapsler settes
                automatisk, mens analytiske og markedsføringsrelaterte
                informasjonskapsler kun settes med ditt samtykke. Du kan når som
                helst endre dine innstillinger for informasjonskapsler via
                innstillingene i nettleseren din.
              </p>
            </div>

            {/* 7. Kontakt oss */}
            <div>
              <h2 className="mb-3 text-xl font-bold text-foreground">
                7. Kontakt oss
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Har du spørsmål om vår behandling av personopplysninger eller
                ønsker du å utøve dine rettigheter, kan du kontakte oss
                på{" "}
                <a
                  href="mailto:personvern@taskly.no"
                  className="text-primary underline hover:text-primary/80"
                >
                  personvern@taskly.no
                </a>
                . Vi vil svare på din henvendelse så snart som mulig, og senest
                innen 30 dager.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
