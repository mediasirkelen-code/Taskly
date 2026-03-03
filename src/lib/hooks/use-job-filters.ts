"use client";

import {
  parseAsString,
  parseAsInteger,
  useQueryStates,
  parseAsStringLiteral,
} from "nuqs";

export const REGION_OPTIONS = [
  { slug: "alle", label: "Hele Norge" },
  { slug: "oslo", label: "Oslo" },
  { slug: "bergen", label: "Bergen" },
  { slug: "trondheim", label: "Trondheim" },
  { slug: "stavanger", label: "Stavanger" },
  { slug: "kristiansand", label: "Kristiansand" },
  { slug: "tromso", label: "Tromsø" },
  { slug: "drammen", label: "Drammen" },
  { slug: "fredrikstad", label: "Fredrikstad" },
  { slug: "sandnes", label: "Sandnes" },
] as const;

export const BUDGET_OPTIONS = [
  { slug: "alle", label: "Alle", min: null, max: null },
  { slug: "under-10k", label: "Under 10 000 kr", min: null, max: 10000 },
  { slug: "10k-50k", label: "10 000–50 000 kr", min: 10000, max: 50000 },
  { slug: "50k-100k", label: "50 000–100 000 kr", min: 50000, max: 100000 },
  { slug: "over-100k", label: "Over 100 000 kr", min: 100000, max: null },
] as const;

export function getBudgetRange(slug: string) {
  return BUDGET_OPTIONS.find((o) => o.slug === slug) ?? BUDGET_OPTIONS[0];
}

export function matchesRegion(city: string | null, regionSlug: string): boolean {
  if (regionSlug === "alle") return true;
  if (!city) return false;
  const normalized = city.toLowerCase().trim();
  const region = REGION_OPTIONS.find((r) => r.slug === regionSlug);
  if (!region) return false;
  // Match slug against city name (handles "Tromsø" vs "tromso" etc.)
  return (
    normalized.includes(region.slug) ||
    normalized.includes(region.label.toLowerCase())
  );
}

export const jobFilterParsers = {
  kategori: parseAsString.withDefault("alle"),
  region: parseAsString.withDefault("alle"),
  budsjett: parseAsString.withDefault("alle"),
  sorter: parseAsStringLiteral([
    "newest",
    "budget_desc",
    "budget_asc",
    "deadline",
  ] as const).withDefault("newest"),
  side: parseAsInteger.withDefault(1),
};

export function useJobFilters() {
  return useQueryStates(jobFilterParsers, {
    shallow: true,
    throttleMs: 300,
  });
}
