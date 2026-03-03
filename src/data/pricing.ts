import type { LucideIcon } from "lucide-react";
import {
  Zap,
  BarChart3,
  ShieldCheck,
  MessageSquare,
  Eye,
  Users,
  Headphones,
  Brain,
  Award,
} from "lucide-react";

export type BillingInterval = "monthly" | "yearly";

export interface PricingFeature {
  name: string;
  icon: LucideIcon;
  tiers: {
    gratis: string | boolean;
    proff: string | boolean;
    premium: string | boolean;
  };
}

export interface PricingTier {
  id: "gratis" | "proff" | "premium";
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  cta: string;
  ctaHref: string;
  ctaVariant: "outline" | "cta" | "secondary";
  badge?: string;
  highlighted?: boolean;
}

export const tiers: PricingTier[] = [
  {
    id: "gratis",
    name: "Gratis",
    description: "Perfekt for å komme i gang og teste plattformen.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: "Kom i gang",
    ctaHref: "/registrer-bedrift",
    ctaVariant: "outline",
  },
  {
    id: "proff",
    name: "Proff",
    description: "For aktive bedrifter som vil vokse og vinne flere oppdrag.",
    monthlyPrice: 990,
    yearlyPrice: 790,
    cta: "Start gratis prøveperiode",
    ctaHref: "/registrer-bedrift?plan=proff",
    ctaVariant: "cta",
    badge: "Mest populær",
    highlighted: true,
  },
  {
    id: "premium",
    name: "Premium",
    description: "For etablerte bedrifter som vil dominere sitt marked.",
    monthlyPrice: 1990,
    yearlyPrice: 1590,
    cta: "Kontakt oss",
    ctaHref: "/kontakt?emne=premium",
    ctaVariant: "secondary",
  },
];

export const features: PricingFeature[] = [
  {
    name: "Anbud per måned",
    icon: Zap,
    tiers: { gratis: "3", proff: "Ubegrenset", premium: "Ubegrenset" },
  },
  {
    name: "Bedriftsprofil",
    icon: Users,
    tiers: {
      gratis: "Grunnleggende",
      proff: "Komplett",
      premium: "Komplett + boost",
    },
  },
  {
    name: "Meldinger",
    icon: MessageSquare,
    tiers: { gratis: true, proff: true, premium: true },
  },
  {
    name: "AI-jobbmatching",
    icon: Brain,
    tiers: {
      gratis: false,
      proff: "Prioritert + varsler",
      premium: "Prioritert + 30 min forsprang",
    },
  },
  {
    name: "Synlighet i søk",
    icon: Eye,
    tiers: {
      gratis: "Standard",
      proff: "Prioritert",
      premium: "Topplassering",
    },
  },
  {
    name: "Statistikk",
    icon: BarChart3,
    tiers: {
      gratis: "Grunnleggende",
      proff: "Dashboard",
      premium: "Avansert + markedsinnsikt",
    },
  },
  {
    name: "Verifisert-merke",
    icon: ShieldCheck,
    tiers: { gratis: false, proff: true, premium: true },
  },
  {
    name: "Kundestøtte",
    icon: Headphones,
    tiers: {
      gratis: "Selvbetjening",
      proff: "E-post",
      premium: "Prioritert + dedikert",
    },
  },
  {
    name: "Flerbruker",
    icon: Award,
    tiers: { gratis: false, proff: false, premium: "Inntil 5 brukere" },
  },
];

export const pricingFaq = [
  {
    question: "Kan jeg bytte plan når som helst?",
    answer:
      "Ja, du kan oppgradere eller nedgradere planen din når som helst. Ved oppgradering får du tilgang til nye funksjoner umiddelbart. Ved nedgradering beholder du tilgangen ut gjeldende faktureringsperiode.",
  },
  {
    question: "Hva er et anbud?",
    answer:
      "Et anbud er et tilbud du sender til en kunde som har lagt ut en jobb. Du beskriver hva du kan gjøre, hva det koster, og når du kan begynne. Kunden velger det anbudet som passer best.",
  },
  {
    question: "Hvordan fungerer fakturering?",
    answer:
      "Du velger mellom månedlig eller årlig betaling. Årlig betaling gir deg opp til 20% rabatt. Du kan betale med kort eller faktura. Alle priser er ekskl. mva.",
  },
  {
    question: "Kan jeg kansellere abonnementet?",
    answer:
      "Du kan kansellere abonnementet når som helst. Du beholder tilgangen ut gjeldende faktureringsperiode, og det er ingen bindingstid.",
  },
  {
    question: "Hva skjer med anbudene mine hvis jeg nedgraderer?",
    answer:
      "Eksisterende anbud påvirkes ikke. Du vil fortsatt kunne følge opp pågående samtaler og jobber. Men du kan ikke sende nye anbud utover grensen på din nye plan.",
  },
  {
    question: "Er det noen skjulte kostnader?",
    answer:
      "Nei, det er ingen skjulte kostnader. Prisen du ser er prisen du betaler. Vi tar ingen provisjon på jobbene du vinner gjennom plattformen.",
  },
];
