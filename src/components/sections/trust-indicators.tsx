import Image from "next/image";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

const indicators = [
  {
    illustration: "/icons/trust/verifiserte-bedrifter.svg",
    title: "Verifiserte bedrifter",
    description: "Alle er verifisert med organisasjonsnummer og fagbrev.",
  },
  {
    illustration: "/icons/trust/ekte-anmeldelser.svg",
    title: "Ekte anmeldelser",
    description: "Les tilbakemeldinger fra andre kunder før du velger.",
  },
  {
    illustration: "/icons/trust/gratis-a-bruke.svg",
    title: "Helt gratis å bruke",
    description: "Du betaler kun for selve arbeidet — ingen skjulte kostnader.",
  },
  {
    illustration: "/icons/trust/tusen-fagfolk.svg",
    title: "1 000+ fagfolk",
    description: "Stor bredde av kvalifiserte håndverkere over hele Norge.",
  },
];

export function TrustIndicators() {
  return (
    <section className="bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealOnScroll className="text-center mb-12">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
            Derfor velger tusenvis Taskly
          </h2>
        </RevealOnScroll>

        <StaggerChildren className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {indicators.map((item) => (
            <StaggerChild key={item.title}>
              <div className="flex flex-col items-center text-center rounded-xl border border-muted bg-white p-6 h-full">
                <Image
                  src={item.illustration}
                  alt={item.title}
                  width={80}
                  height={80}
                  className="h-20 w-20 mb-4"
                />
                <h3 className="text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </StaggerChild>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
