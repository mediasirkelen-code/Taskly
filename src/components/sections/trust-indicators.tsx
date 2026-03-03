import { ShieldCheck, MessageSquareHeart, Banknote, Users } from "lucide-react";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

const indicators = [
  {
    icon: ShieldCheck,
    title: "Verifiserte bedrifter",
    description: "Alle er verifisert med organisasjonsnummer og fagbrev.",
  },
  {
    icon: MessageSquareHeart,
    title: "Ekte anmeldelser",
    description: "Les tilbakemeldinger fra andre kunder før du velger.",
  },
  {
    icon: Banknote,
    title: "Helt gratis å bruke",
    description: "Du betaler kun for selve arbeidet — ingen skjulte kostnader.",
  },
  {
    icon: Users,
    title: "1 000+ fagfolk",
    description: "Stor bredde av kvalifiserte håndverkere over hele Norge.",
  },
];

export function TrustIndicators() {
  return (
    <section className="bg-sand-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealOnScroll className="text-center mb-12">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
            Derfor velger tusenvis Taskly
          </h2>
        </RevealOnScroll>

        <StaggerChildren className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {indicators.map((item) => (
            <StaggerChild key={item.title}>
              <div className="flex flex-col items-center text-center rounded-xl border border-sand-200 bg-white p-6 h-full">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-50 mb-4">
                  <item.icon className="size-6 text-primary" />
                </div>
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
