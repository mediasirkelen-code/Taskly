"use client";

import {
  parseAsString,
  parseAsInteger,
  useQueryStates,
  parseAsStringLiteral,
} from "nuqs";

export const jobFilterParsers = {
  sok: parseAsString.withDefault(""),
  kategori: parseAsString.withDefault("alle"),
  by: parseAsString.withDefault(""),
  budsjettMin: parseAsInteger,
  budsjettMaks: parseAsInteger,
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
    shallow: false,
    throttleMs: 300,
  });
}
