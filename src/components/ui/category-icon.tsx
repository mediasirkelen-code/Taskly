import Image from "next/image";
import {
  Bath,
  ShieldCheck,
  Grid3X3,
  Droplets,
  Palette,
  ShieldAlert,
  Layers,
  DoorOpen,
  Ruler,
  Plug,
  LayoutGrid,
  Droplet,
  Sparkles,
  Thermometer,
  Columns3,
  Umbrella,
  Sun,
  Flower2,
  Fence,
  Waves,
  Warehouse,
  Axe,
  Footprints,
  BatteryCharging,
  Smartphone,
  Shield,
  Lightbulb,
  CircuitBoard,
  Flame,
  ArrowDownCircle,
  ThermometerSun,
  Brush,
  Eraser,
  PaintBucket,
  Building2,
  GlassWater,
  Package,
  AppWindow,
  Boxes,
  Box,
  KeyRound,
  Bug,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Slugs that have SVG illustrations in /public/icons/categories/ */
const SLUGS_WITH_SVG = new Set([
  "alarm-sikkerhet",
  "annet",
  "avlop",
  "baderom",
  "baderomsdesign",
  "balkongrenovering",
  "beis-lakk",
  "belysning",
  "benkeplater",
  "betongarbeid",
  "bod-loft",
  "dekorasjonsmaling",
  "dorer",
  "drenering",
  "elbil-lader",
  "elektriker",
  "epoxygulv",
  "etterisolering",
  "fasade",
  "fasademaling",
  "flislegging",
  "flytting",
  "garasje",
  "garderobelosninger",
  "gjerde",
  "glassmaker",
  "gulvlegging",
  "gulvsliping",
  "gulvvarme",
  "hagearbeid",
  "hagedesign",
  "hvitevarer",
  "innredningssnekker",
  "kjokken",
  "laminat",
  "lasesmed",
  "maling",
  "membranlegging",
  "murerarbeid",
  "parkett",
  "renhold",
  "rorlegger",
  "sanitararbeid",
  "sentralvarme",
  "sikringsskap",
  "skadedyrkontroll",
  "smart-hjem",
  "snekker",
  "solceller",
  "sparkling",
  "sveiser",
  "takarbeid",
  "takrenner",
  "taktetting",
  "takvindu",
  "tapetsering",
  "terrasse",
  "tilbygg",
  "trefelling",
  "utemiljo",
  "vannlekkasje",
  "varmesystemer",
  "varmtvannsbereder",
  "vatromstetting",
  "verandabygging",
  "vinduer",
  "vinylgulv",
]);

/** Fallback Lucide icon per category slug */
const LUCIDE_MAP: Record<string, LucideIcon> = {
  // Bad & Våtrom
  baderom: Bath,
  membranlegging: ShieldCheck,
  flislegging: Grid3X3,
  sanitararbeid: Droplets,
  baderomsdesign: Palette,
  vatromstetting: ShieldAlert,
  // Kjøkken & Garderobe
  kjokken: LayoutGrid,
  benkeplater: Layers,
  garderobelosninger: DoorOpen,
  innredningssnekker: Ruler,
  hvitevarer: Plug,
  // Gulv & Overflater
  gulvlegging: Layers,
  parkett: Layers,
  laminat: LayoutGrid,
  vinylgulv: Droplet,
  epoxygulv: Box,
  gulvsliping: Sparkles,
  // Tak & Fasade
  takarbeid: Building2,
  fasade: Building2,
  takrenner: ArrowDownCircle,
  etterisolering: Thermometer,
  balkongrenovering: Columns3,
  taktetting: Umbrella,
  takvindu: Sun,
  // Hage & Utendørs
  hagearbeid: Flower2,
  hagedesign: Flower2,
  terrasse: Fence,
  gjerde: Fence,
  drenering: Waves,
  garasje: Warehouse,
  trefelling: Axe,
  utemiljo: Footprints,
  // Elektro & Teknikk
  elektriker: Lightbulb,
  "elbil-lader": BatteryCharging,
  solceller: Sun,
  "smart-hjem": Smartphone,
  "alarm-sikkerhet": Shield,
  belysning: Lightbulb,
  sikringsskap: CircuitBoard,
  // Rør & VVS
  rorlegger: Droplets,
  varmesystemer: Flame,
  vannlekkasje: Droplet,
  avlop: ArrowDownCircle,
  varmtvannsbereder: Flame,
  sentralvarme: ThermometerSun,
  gulvvarme: ThermometerSun,
  // Maling & Overflatebehandling
  maling: PaintBucket,
  tapetsering: Brush,
  "beis-lakk": Brush,
  sparkling: Eraser,
  fasademaling: PaintBucket,
  dekorasjonsmaling: Palette,
  // Snekker & Bygg
  snekker: Ruler,
  tilbygg: Building2,
  verandabygging: GlassWater,
  "bod-loft": Package,
  vinduer: AppWindow,
  dorer: DoorOpen,
  murerarbeid: Boxes,
  betongarbeid: Box,
  // Service & Annet
  renhold: Sparkles,
  flytting: Package,
  lasesmed: KeyRound,
  skadedyrkontroll: Bug,
  glassmaker: GlassWater,
  sveiser: Flame,
  annet: HelpCircle,
};

/** Container + inner icon size presets */
const SIZE_MAP: Record<number, { container: string; icon: string; rounded: string }> = {
  16:  { container: "h-4 w-4",   icon: "h-2.5 w-2.5", rounded: "rounded" },
  32:  { container: "h-8 w-8",   icon: "h-4 w-4",     rounded: "rounded-lg" },
  40:  { container: "h-10 w-10", icon: "h-5 w-5",     rounded: "rounded-xl" },
  64:  { container: "h-16 w-16", icon: "h-8 w-8",     rounded: "rounded-xl" },
  96:  { container: "h-24 w-24", icon: "h-12 w-12",   rounded: "rounded-2xl" },
  128: { container: "h-32 w-32", icon: "h-16 w-16",   rounded: "rounded-2xl" },
  200: { container: "h-48 w-48", icon: "h-24 w-24",   rounded: "rounded-3xl" },
};

function getSizeClasses(size: number) {
  return SIZE_MAP[size] ?? SIZE_MAP[64];
}

export function CategoryIcon({
  slug,
  name,
  size = 64,
  className,
}: {
  slug: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const { container, icon, rounded } = getSizeClasses(size);

  // Use SVG if available
  if (SLUGS_WITH_SVG.has(slug)) {
    return (
      <Image
        src={`/icons/categories/${slug}.svg`}
        alt={name}
        width={size}
        height={size}
        className={cn(container, className)}
      />
    );
  }

  // Fallback to Lucide icon
  const Icon = LUCIDE_MAP[slug] ?? HelpCircle;

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-navy-600/10",
        rounded,
        container,
        className
      )}
    >
      <Icon
        className={cn("text-navy-600", icon)}
        strokeWidth={1.5}
      />
    </div>
  );
}
