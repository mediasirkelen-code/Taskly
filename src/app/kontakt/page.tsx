import { Mail, Phone, MapPin } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { ContactForm } from "./contact-form";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

export const metadata = {
  title: "Kontakt oss | Taskly",
  description:
    "Ta kontakt med Taskly. Vi hjelper deg gjerne med spørsmål om tjenester, registrering og bruk av plattformen.",
};

const contactCards = [
  {
    icon: Mail,
    title: "E-post",
    value: "hei@taskly.no",
  },
  {
    icon: Phone,
    title: "Telefon",
    value: "+47 22 00 00 00",
  },
  {
    icon: MapPin,
    title: "Adresse",
    value: "Storgata 1, 0155 Oslo",
  },
];

const faqItems = [
  {
    question: "Hvor lang tid tar det å få svar?",
    answer:
      "Vi svarer vanligvis innen 24 timer på hverdager. I travle perioder kan det ta opptil 48 timer.",
  },
  {
    question: "Hvordan registrerer jeg bedriften min?",
    answer:
      "Gå til «Registrer bedrift»-siden og fyll ut skjemaet med bedriftsinformasjon, organisasjonsnummer og kontaktdetaljer. Etter godkjenning kan du begynne å motta oppdrag.",
  },
  {
    question: "Hva koster det å bruke Taskly?",
    answer:
      "Det er helt gratis å legge ut en jobb og motta anbud. Håndverkere betaler kun en liten avgift når de vinner et oppdrag.",
  },
  {
    question: "Kan jeg avbestille en jobb etter at jeg har lagt den ut?",
    answer:
      "Ja, du kan avbestille en jobb når som helst før du har akseptert et anbud. Gå til «Mine jobber» i dashbordet og velg avbestill.",
  },
];

export default function KontaktPage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <PageHero
        title="Kontakt"
        highlight="oss"
        description="Har du spørsmål? Vi er her for å hjelpe. Ta kontakt med oss via skjemaet eller informasjonen under."
      />

      {/* ─── Contact Form + Info ─── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-5">
            {/* Left column — form */}
            <RevealOnScroll direction="left" className="lg:col-span-3">
              <ContactForm />
            </RevealOnScroll>

            {/* Right column — contact info */}
            <div className="lg:col-span-2">
              <StaggerChildren className="flex flex-col gap-6">
                {contactCards.map((card) => (
                  <StaggerChild
                    key={card.title}
                    className="rounded-xl border border-sand-200 bg-sand-50 p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                        <card.icon className="size-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-muted-foreground">
                          {card.value}
                        </p>
                      </div>
                    </div>
                  </StaggerChild>
                ))}
              </StaggerChildren>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="bg-sand-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              Vanlige spørsmål
            </h2>
          </RevealOnScroll>

          <StaggerChildren className="mx-auto max-w-3xl space-y-4">
            {faqItems.map((item) => (
              <StaggerChild key={item.question}>
                <details className="group rounded-xl border border-sand-200 bg-white">
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-4 font-medium text-foreground">
                    {item.question}
                    <span className="ml-4 text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-6 pb-4 text-muted-foreground">
                    {item.answer}
                  </div>
                </details>
              </StaggerChild>
            ))}
          </StaggerChildren>
        </div>
      </section>
    </>
  );
}
