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

export type Fylke = {
  slug: string;
  name: string;
  kommuner: string[];
};

export const FYLKER: Fylke[] = [
  { slug: "oslo", name: "Oslo", kommuner: ["Oslo"] },
  {
    slug: "viken",
    name: "Viken",
    kommuner: [
      "Drammen", "Fredrikstad", "Sarpsborg", "Bærum", "Asker",
      "Lillestrøm", "Moss", "Halden", "Kongsberg", "Ringerike",
      "Ski", "Ås", "Nesodden", "Lørenskog", "Rælingen",
    ],
  },
  {
    slug: "innlandet",
    name: "Innlandet",
    kommuner: [
      "Hamar", "Lillehammer", "Gjøvik", "Elverum", "Kongsvinger",
      "Ringsaker", "Stange", "Gran", "Østre Toten",
    ],
  },
  {
    slug: "vestfold-telemark",
    name: "Vestfold og Telemark",
    kommuner: [
      "Tønsberg", "Sandefjord", "Larvik", "Skien", "Porsgrunn",
      "Horten", "Holmestrand", "Bamble", "Notodden",
    ],
  },
  {
    slug: "agder",
    name: "Agder",
    kommuner: [
      "Kristiansand", "Arendal", "Grimstad", "Mandal", "Lillesand",
      "Vennesla", "Lindesnes", "Farsund", "Flekkefjord",
    ],
  },
  {
    slug: "rogaland",
    name: "Rogaland",
    kommuner: [
      "Stavanger", "Sandnes", "Haugesund", "Sola", "Randaberg",
      "Klepp", "Time", "Karmøy", "Eigersund",
    ],
  },
  {
    slug: "vestland",
    name: "Vestland",
    kommuner: [
      "Bergen", "Askøy", "Øygarden", "Stord", "Bømlo",
      "Os", "Voss", "Odda", "Førde", "Florø",
    ],
  },
  {
    slug: "more-romsdal",
    name: "Møre og Romsdal",
    kommuner: [
      "Ålesund", "Molde", "Kristiansund", "Volda", "Ulstein",
      "Herøy", "Sula",
    ],
  },
  {
    slug: "trondelag",
    name: "Trøndelag",
    kommuner: [
      "Trondheim", "Steinkjer", "Stjørdal", "Levanger", "Namsos",
      "Malvik", "Melhus", "Skaun", "Orkland",
    ],
  },
  {
    slug: "nordland",
    name: "Nordland",
    kommuner: [
      "Bodø", "Narvik", "Mo i Rana", "Mosjøen", "Sortland",
      "Svolvær", "Leknes", "Fauske",
    ],
  },
  {
    slug: "troms",
    name: "Troms",
    kommuner: [
      "Tromsø", "Harstad", "Finnsnes", "Bardufoss", "Sjøvegan",
    ],
  },
  {
    slug: "finnmark",
    name: "Finnmark",
    kommuner: [
      "Alta", "Hammerfest", "Kirkenes", "Vadsø", "Vardø",
      "Honningsvåg", "Tana",
    ],
  },
];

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

  // Check if it's a fylke slug — match against any kommune in that fylke
  const fylke = FYLKER.find((f) => f.slug === regionSlug);
  if (fylke) {
    return fylke.kommuner.some(
      (k) =>
        normalized.includes(k.toLowerCase()) ||
        k.toLowerCase().includes(normalized)
    );
  }

  // Check if it's a specific kommune slug (city name used directly)
  return normalized.includes(regionSlug.replace(/-/g, " "));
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
    "match",
  ] as const).withDefault("newest"),
  side: parseAsInteger.withDefault(1),
  visning: parseAsStringLiteral(["alle", "anbefalt"] as const).withDefault("alle"),
};

export function useJobFilters() {
  return useQueryStates(jobFilterParsers, {
    shallow: true,
    throttleMs: 300,
  });
}
