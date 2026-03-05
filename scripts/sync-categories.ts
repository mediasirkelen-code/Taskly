/**
 * Sync frontend categories to Supabase DB.
 *
 * Usage: npx tsx scripts/sync-categories.ts
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local
 */

import { createClient } from "@supabase/supabase-js";
import { categoryGroups } from "../src/data/categories";
import { readFileSync } from "fs";
import { resolve } from "path";

// ── Load .env.local ──
function loadEnv() {
  const envPath = resolve(__dirname, "../.env.local");
  const content = readFileSync(envPath, "utf-8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

async function main() {
  console.log("Syncing frontend categories to Supabase...\n");

  // Build upsert rows from frontend data
  const rows: {
    name: string;
    slug: string;
    description: string;
    icon: string;
    sort_order: number;
    is_active: boolean;
  }[] = [];

  const frontendSlugs = new Set<string>();
  let sortOrder = 0;

  for (const group of categoryGroups) {
    for (const item of group.items) {
      sortOrder++;
      frontendSlugs.add(item.slug);
      rows.push({
        name: item.name,
        slug: item.slug,
        description: item.description,
        icon: item.icon,
        sort_order: sortOrder,
        is_active: true,
      });
    }
  }

  console.log(`Frontend has ${rows.length} categories across ${categoryGroups.length} groups.`);

  // Upsert all categories (on conflict on slug)
  const { data: upserted, error: upsertError } = await supabase
    .from("categories")
    .upsert(rows, { onConflict: "slug" })
    .select("slug");

  if (upsertError) {
    console.error("Upsert error:", upsertError.message);
    process.exit(1);
  }

  console.log(`Upserted ${upserted?.length ?? 0} categories.`);

  // Deactivate DB categories whose slug no longer exists in frontend
  const { data: allDbCategories } = await supabase
    .from("categories")
    .select("slug, is_active");

  const staleSlugs = (allDbCategories ?? [])
    .filter((c) => !frontendSlugs.has(c.slug) && c.is_active)
    .map((c) => c.slug);

  if (staleSlugs.length > 0) {
    const { error: deactivateError } = await supabase
      .from("categories")
      .update({ is_active: false })
      .in("slug", staleSlugs);

    if (deactivateError) {
      console.error("Deactivation error:", deactivateError.message);
    } else {
      console.log(`Deactivated ${staleSlugs.length} stale categories: ${staleSlugs.join(", ")}`);
    }
  } else {
    console.log("No stale categories to deactivate.");
  }

  // Verify final state
  const { count } = await supabase
    .from("categories")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  console.log(`\nDone! ${count} active categories in DB.`);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
