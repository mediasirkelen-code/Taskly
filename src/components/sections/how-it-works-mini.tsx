import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import {
  StaggerChildren,
  StaggerChild,
} from "@/components/animations/StaggerChildren";

const steps = [
  {
    num: 1,
    title: "Beskriv jobben",
    description: "Fortell oss hva du trenger — det tar bare et par minutter.",
  },
  {
    num: 2,
    title: "Motta anbud",
    description: "Kvalifiserte håndverkere sender deg anbud med pris.",
  },
  {
    num: 3,
    title: "Velg og start",
    description: "Sammenlign tilbudene og velg den beste for deg.",
  },
];

export function HowItWorksMini() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealOnScroll className="text-center mb-12">
          <p className="text-sm font-semibold text-primary mb-2">
            Enklere enn du tror
          </p>
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
            Slik fungerer det
          </h2>
        </RevealOnScroll>

        <StaggerChildren className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <StaggerChild key={step.num} className="text-center">
              <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {step.num}
              </div>
              <h3 className="text-lg font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {step.description}
              </p>
            </StaggerChild>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
