// scripts/import-postal-codes.ts
// Usage: npx tsx scripts/import-postal-codes.ts < /tmp/postnummerregister.tsv >> supabase/migrations/00009_postal_codes.sql

import { readFileSync } from "fs";

const input = readFileSync("/dev/stdin", "latin1");
const lines = input
  .trim()
  .split(/\r?\n/)
  .filter((line) => line.trim().length > 0);

console.log("\n-- Imported postal codes from Bring/Posten register");
console.log(
  "INSERT INTO postal_codes (postal_code, city_name, municipality_code, municipality, category) VALUES"
);

const values = lines.map((line, i) => {
  const [postalCode, cityName, municipalityCode, municipality, category] =
    line.split("\t");
  const esc = (s: string) => s.replace(/'/g, "''").trim();
  const comma = i < lines.length - 1 ? "," : ";";
  return `  ('${esc(postalCode)}', '${esc(cityName)}', '${esc(municipalityCode)}', '${esc(municipality)}', '${esc(category)}')${comma}`;
});

values.forEach((v) => console.log(v));
