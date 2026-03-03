# Postnummer-basert lokasjon & jobb-redigering — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Norwegian postal code database, location-based matching, business service areas, postal code auto-fill, and job editing.

**Architecture:** Import Bring/Posten postal codes into a Supabase `postal_codes` table. Create a `business_service_areas` junction table for business coverage. Build a reusable `PostalCodeInput` component. Update matching RPCs to use service areas. Add job editing page with bid-based restrictions.

**Tech Stack:** Next.js 15, Supabase (PostgreSQL), TypeScript, Tailwind CSS, Zod, shadcn/ui

---

### Task 1: Postal codes migration — create table and import data

**Files:**
- Create: `supabase/migrations/00009_postal_codes.sql`
- Create: `scripts/import-postal-codes.ts` (one-time import helper)

**Step 1: Download Bring postal code data**

Download the official Bring/Posten postal code register (tab-separated):

```bash
curl -o /tmp/postnummerregister.tsv "https://data.bring.no/postnummerregister/postnummerregister-ansi.txt"
head -5 /tmp/postnummerregister.tsv
```

Expected: TSV with columns: postnummer, poststed, kommunekode, kommunenavn, kategori (G/P/B/S)

**Step 2: Write the migration SQL**

```sql
-- supabase/migrations/00009_postal_codes.sql

-- Postal codes table (Norwegian postal code register from Bring/Posten)
CREATE TABLE postal_codes (
  postal_code TEXT PRIMARY KEY,       -- "0571"
  city_name   TEXT NOT NULL,          -- "OSLO"
  municipality_code TEXT NOT NULL,    -- "0301"
  municipality TEXT NOT NULL,         -- "OSLO"
  category    TEXT NOT NULL           -- G=gate, P=postboks, B=bydel, S=service
);

-- Indexes for lookups
CREATE INDEX idx_postal_codes_municipality ON postal_codes(municipality);
CREATE INDEX idx_postal_codes_city_name ON postal_codes(city_name);

-- RLS: public read access
ALTER TABLE postal_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "postal_codes_public_read" ON postal_codes
  FOR SELECT USING (true);
```

**Step 3: Write the import script**

Create `scripts/import-postal-codes.ts` — reads TSV, generates INSERT statements, outputs SQL to stdout. The plan owner should parse the Bring TSV format (tab-separated, ANSI encoding: postnummer\tpoststed\tkommunekode\tkommunenavn\tkategori).

```typescript
// scripts/import-postal-codes.ts
// Usage: npx tsx scripts/import-postal-codes.ts < /tmp/postnummerregister.tsv >> supabase/migrations/00009_postal_codes.sql

import { readFileSync } from "fs";

const input = readFileSync("/dev/stdin", "latin1");
const lines = input.trim().split("\n");

console.log("\n-- Imported postal codes from Bring/Posten register");
console.log("INSERT INTO postal_codes (postal_code, city_name, municipality_code, municipality, category) VALUES");

const values = lines.map((line, i) => {
  const [postalCode, cityName, municipalityCode, municipality, category] = line.split("\t");
  const esc = (s: string) => s.replace(/'/g, "''").trim();
  const comma = i < lines.length - 1 ? "," : ";";
  return `  ('${esc(postalCode)}', '${esc(cityName)}', '${esc(municipalityCode)}', '${esc(municipality)}', '${esc(category)}')${comma}`;
});

values.forEach((v) => console.log(v));
```

**Step 4: Run import and append to migration**

```bash
npx tsx scripts/import-postal-codes.ts < /tmp/postnummerregister.tsv >> supabase/migrations/00009_postal_codes.sql
```

Verify: `grep -c "INSERT\|VALUES\|^\s*(" supabase/migrations/00009_postal_codes.sql` — should show ~5000 value rows.

**Step 5: Commit**

```bash
git add supabase/migrations/00009_postal_codes.sql scripts/import-postal-codes.ts
git commit -m "feat: add postal_codes table with Bring/Posten data"
```

---

### Task 2: Business service areas migration

**Files:**
- Create: `supabase/migrations/00010_business_service_areas.sql`

**Step 1: Write the migration**

```sql
-- supabase/migrations/00010_business_service_areas.sql

-- Business service areas — which postal codes a business covers
CREATE TABLE business_service_areas (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id  UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  postal_code  TEXT NOT NULL REFERENCES postal_codes(postal_code),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, postal_code)
);

CREATE INDEX idx_bsa_business ON business_service_areas(business_id);
CREATE INDEX idx_bsa_postal ON business_service_areas(postal_code);

-- RLS
ALTER TABLE business_service_areas ENABLE ROW LEVEL SECURITY;

-- Businesses can manage their own service areas
CREATE POLICY "bsa_select" ON business_service_areas
  FOR SELECT USING (true);

CREATE POLICY "bsa_insert" ON business_service_areas
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );

CREATE POLICY "bsa_delete" ON business_service_areas
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND profile_id = auth.uid())
  );
```

**Step 2: Commit**

```bash
git add supabase/migrations/00010_business_service_areas.sql
git commit -m "feat: add business_service_areas table"
```

---

### Task 3: Update matching RPCs to use service areas

**Files:**
- Create: `supabase/migrations/00011_update_matching_rpcs.sql`

**Step 1: Write the updated RPCs**

This migration uses `CREATE OR REPLACE FUNCTION` to update both RPC functions. The key change is the location scoring section — instead of simple city/prefix matching, we check `business_service_areas`.

For `match_jobs_to_business`:
- Replace lines 244-250 logic with:
  - 0.20 if job's postal_code exists in business's service areas (exact match)
  - 0.12 if job's postal_code is in same municipality as any service area postal code
  - 0.05 if same county

For `match_businesses_to_job`:
- Replace lines 313-319 logic with:
  - 0.20 if job's postal_code exists in business's service areas
  - 0.12 if same municipality
  - 0.05 if same county

Both functions need to JOIN `postal_codes` to resolve municipality/county from postal codes.

```sql
-- supabase/migrations/00011_update_matching_rpcs.sql

-- Updated match_jobs_to_business with service area matching
CREATE OR REPLACE FUNCTION match_jobs_to_business(
  p_business_id UUID,
  p_limit INTEGER DEFAULT 20,
  p_category_id UUID DEFAULT NULL,
  p_city TEXT DEFAULT NULL
)
RETURNS TABLE (
  job_id UUID,
  title TEXT,
  description TEXT,
  budget_min NUMERIC,
  budget_max NUMERIC,
  city TEXT,
  postal_code TEXT,
  deadline DATE,
  status job_status,
  created_at TIMESTAMPTZ,
  consumer_id UUID,
  category_id UUID,
  category_name TEXT,
  category_slug TEXT,
  consumer_name TEXT,
  consumer_avatar TEXT,
  bid_count BIGINT,
  is_bookmarked BOOLEAN,
  total_score DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  v_business businesses%ROWTYPE;
  v_business_categories UUID[];
BEGIN
  SELECT * INTO v_business FROM businesses WHERE id = p_business_id;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT array_agg(bc.category_id) INTO v_business_categories
  FROM business_categories bc WHERE bc.business_id = p_business_id;

  RETURN QUERY
  SELECT
    j.id AS job_id,
    j.title,
    j.description,
    j.budget_min,
    j.budget_max,
    j.city,
    j.postal_code,
    j.deadline,
    j.status,
    j.created_at,
    j.consumer_id,
    j.category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    p.full_name AS consumer_name,
    p.avatar_url AS consumer_avatar,
    (SELECT COUNT(*) FROM bids b WHERE b.job_id = j.id) AS bid_count,
    EXISTS(SELECT 1 FROM job_bookmarks jb WHERE jb.job_id = j.id AND jb.business_id = p_business_id) AS is_bookmarked,
    (
      -- 35% Semantic similarity (cosine)
      COALESCE(
        CASE WHEN j.embedding IS NOT NULL AND v_business.embedding IS NOT NULL
          THEN (1 - (j.embedding <=> v_business.embedding)) * 0.35
          ELSE 0
        END, 0
      )
      -- 25% Category match
      + CASE WHEN j.category_id = ANY(v_business_categories) THEN 0.25 ELSE 0 END
      -- 20% Location proximity (service areas)
      + CASE
          -- Exact: job postal code in business service areas
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            WHERE bsa.business_id = p_business_id AND bsa.postal_code = j.postal_code
          ) THEN 0.20
          -- Same municipality
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = j.postal_code
            WHERE bsa.business_id = p_business_id
              AND pc_bsa.municipality = pc_job.municipality
          ) THEN 0.12
          -- Same county
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = j.postal_code
            WHERE bsa.business_id = p_business_id
              AND pc_bsa.county IS NOT NULL
              AND pc_bsa.county = pc_job.county
          ) THEN 0.05
          -- Fallback: old city match for businesses without service areas
          WHEN j.city IS NOT NULL AND v_business.city IS NOT NULL
               AND lower(j.city) = lower(v_business.city) THEN 0.12
          ELSE 0
        END
      -- 10% Recency
      + GREATEST(0, (1 - EXTRACT(EPOCH FROM (now() - j.created_at)) / (30 * 86400))) * 0.10
      -- 10% Budget fit
      + 0.05
    ) AS total_score
  FROM jobs j
  JOIN categories c ON c.id = j.category_id
  JOIN profiles p ON p.id = j.consumer_id
  WHERE j.status = 'open'
    AND NOT EXISTS (SELECT 1 FROM bids b WHERE b.job_id = j.id AND b.business_id = p_business_id)
    AND (p_category_id IS NULL OR j.category_id = p_category_id)
    AND (p_city IS NULL OR lower(j.city) = lower(p_city))
  ORDER BY total_score DESC
  LIMIT p_limit;
END;
$$;

-- Updated match_businesses_to_job with service area matching
CREATE OR REPLACE FUNCTION match_businesses_to_job(
  p_job_id UUID,
  p_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  business_id UUID,
  profile_id UUID,
  company_name TEXT,
  city TEXT,
  avg_rating NUMERIC,
  total_score DOUBLE PRECISION
)
LANGUAGE plpgsql STABLE
AS $$
DECLARE
  v_job jobs%ROWTYPE;
BEGIN
  SELECT * INTO v_job FROM jobs WHERE id = p_job_id;
  IF NOT FOUND THEN RETURN; END IF;

  RETURN QUERY
  SELECT
    bus.id AS business_id,
    bus.profile_id,
    bus.company_name,
    bus.city,
    bus.avg_rating,
    (
      -- 30% Semantic similarity
      COALESCE(
        CASE WHEN v_job.embedding IS NOT NULL AND bus.embedding IS NOT NULL
          THEN (1 - (v_job.embedding <=> bus.embedding)) * 0.30
          ELSE 0
        END, 0
      )
      -- 20% Category match
      + CASE WHEN EXISTS(
          SELECT 1 FROM business_categories bc WHERE bc.business_id = bus.id AND bc.category_id = v_job.category_id
        ) THEN 0.20 ELSE 0 END
      -- 20% Location proximity (service areas)
      + CASE
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            WHERE bsa.business_id = bus.id AND bsa.postal_code = v_job.postal_code
          ) THEN 0.20
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = v_job.postal_code
            WHERE bsa.business_id = bus.id
              AND pc_bsa.municipality = pc_job.municipality
          ) THEN 0.12
          WHEN EXISTS(
            SELECT 1 FROM business_service_areas bsa
            JOIN postal_codes pc_bsa ON pc_bsa.postal_code = bsa.postal_code
            JOIN postal_codes pc_job ON pc_job.postal_code = v_job.postal_code
            WHERE bsa.business_id = bus.id
              AND pc_bsa.county IS NOT NULL
              AND pc_bsa.county = pc_job.county
          ) THEN 0.05
          WHEN v_job.city IS NOT NULL AND bus.city IS NOT NULL
               AND lower(v_job.city) = lower(bus.city) THEN 0.12
          ELSE 0
        END
      -- 20% Rating
      + COALESCE(bus.avg_rating::double precision / 5.0 * 0.20, 0)
      -- 10% Availability
      + CASE WHEN bus.availability = 'available' THEN 0.10
             WHEN bus.availability = 'busy' THEN 0.05
             ELSE 0 END
    ) AS total_score
  FROM businesses bus
  WHERE bus.availability != 'unavailable'
    AND NOT EXISTS (SELECT 1 FROM bids b WHERE b.job_id = p_job_id AND b.business_id = bus.id)
  ORDER BY total_score DESC
  LIMIT p_limit;
END;
$$;
```

**Note:** The `postal_codes` table from Task 1 does not have a `county` column. Either add it in Task 1 migration or remove the county fallback. The Bring data has municipality but not county directly. Simplest approach: remove county matching and keep only exact postal + municipality levels.

**Step 2: Commit**

```bash
git add supabase/migrations/00011_update_matching_rpcs.sql
git commit -m "feat: update matching RPCs with service area location scoring"
```

---

### Task 4: Update database types

**Files:**
- Modify: `src/types/database.ts`

**Step 1: Add postal_codes and business_service_areas types**

Add the new table types to `src/types/database.ts` following the existing pattern. Add `postal_codes` table type with Row/Insert/Update, and `business_service_areas` table type. Also add these to the Tables interface in the Database type.

The exact structure follows the pattern of existing tables in the file. Key fields:

```typescript
// In Database["public"]["Tables"]:

postal_codes: {
  Row: {
    postal_code: string;
    city_name: string;
    municipality_code: string;
    municipality: string;
    category: string;
  };
  Insert: { /* same fields */ };
  Update: { /* all optional */ };
};

business_service_areas: {
  Row: {
    id: string;
    business_id: string;
    postal_code: string;
    created_at: string;
  };
  Insert: {
    id?: string;
    business_id: string;
    postal_code: string;
    created_at?: string;
  };
  Update: {
    id?: string;
    business_id?: string;
    postal_code?: string;
    created_at?: string;
  };
};
```

**Step 2: Commit**

```bash
git add src/types/database.ts
git commit -m "feat: add postal_codes and business_service_areas types"
```

---

### Task 5: PostalCodeInput component

**Files:**
- Create: `src/components/ui/postal-code-input.tsx`

**Step 1: Build the component**

A client component that:
1. Takes a 4-digit postal code input
2. Queries `postal_codes` table in Supabase on valid 4-digit input
3. Displays the resolved city name as read-only text
4. Shows error if postal code not found
5. Calls `onPostalCodeChange(postalCode, cityName)` callback

```typescript
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBrowserClient } from "@supabase/ssr";

interface PostalCodeInputProps {
  postalCode: string;
  cityName: string;
  onPostalCodeChange: (postalCode: string, cityName: string) => void;
  autoFocus?: boolean;
}

export function PostalCodeInput({
  postalCode,
  cityName,
  onPostalCodeChange,
  autoFocus,
}: PostalCodeInputProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (postalCode.length !== 4 || !/^\d{4}$/.test(postalCode)) {
      return;
    }

    setLoading(true);
    setError(null);

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    supabase
      .from("postal_codes")
      .select("city_name, municipality")
      .eq("postal_code", postalCode)
      .single()
      .then(({ data, error: err }) => {
        setLoading(false);
        if (err || !data) {
          setError("Ukjent postnummer");
          onPostalCodeChange(postalCode, "");
        } else {
          onPostalCodeChange(postalCode, data.city_name);
        }
      });
  }, [postalCode]);

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="postal_code">
          Postnummer <span className="text-destructive">*</span>
        </Label>
        <Input
          id="postal_code"
          placeholder="F.eks. 0150"
          value={postalCode}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 4);
            onPostalCodeChange(val, val.length === 4 ? cityName : "");
          }}
          maxLength={4}
          inputMode="numeric"
          autoFocus={autoFocus}
          className={error ? "border-destructive" : ""}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="city">
          Poststed <span className="text-destructive">*</span>
        </Label>
        <Input
          id="city"
          value={loading ? "Søker..." : cityName}
          readOnly
          tabIndex={-1}
          className="bg-muted"
        />
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/ui/postal-code-input.tsx
git commit -m "feat: add PostalCodeInput component with auto-fill"
```

---

### Task 6: Update opprett-jobb wizard to use PostalCodeInput

**Files:**
- Modify: `src/app/opprett-jobb/client.tsx` (lines 541-577)

**Step 1: Replace the location inputs in Step 3**

Replace the manual city + postal_code inputs (lines 552-577) with the `PostalCodeInput` component. The wizard's `city` and `postalCode` state variables are updated via the `onPostalCodeChange` callback.

Replace this section:
```tsx
<div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <Label htmlFor="city">
      By <span className="text-destructive">*</span>
    </Label>
    <Input id="city" ... />
  </div>
  <div className="space-y-2">
    <Label htmlFor="postal_code">
      Postnummer <span className="text-destructive">*</span>
    </Label>
    <Input id="postal_code" ... />
  </div>
</div>
```

With:
```tsx
<PostalCodeInput
  postalCode={postalCode}
  cityName={city}
  onPostalCodeChange={(pc, cn) => {
    setPostalCode(pc);
    setCity(cn);
  }}
  autoFocus
/>
```

Import `PostalCodeInput` at top of file.

**Step 2: Update validation in canProceed**

Find the `canProceed()` function and ensure step 3 validation still checks `city && postalCode` (city is now auto-filled, so it should work).

**Step 3: Commit**

```bash
git add src/app/opprett-jobb/client.tsx
git commit -m "feat: use PostalCodeInput in opprett-jobb wizard"
```

---

### Task 7: Update Zod validation to check postal code exists

**Files:**
- Modify: `src/lib/validations.ts` (lines 26-36)

**Step 1: Update jobSchema and businessProfileSchema**

The postal_code field should still be `z.string().regex(/^\d{4}$/)` — the actual existence check happens client-side via PostalCodeInput and server-side in the action. No schema change needed for this — the component prevents invalid postal codes from being submitted.

However, update the city field to accept auto-filled city names (which are uppercase from Bring data). Consider normalizing: the city field is now auto-filled, so it will always be valid if postal_code is valid.

No changes needed to Zod schemas. Skip this task or just verify.

**Step 2: Commit (if changes made)**

```bash
git commit -m "chore: verify postal code validation"
```

---

### Task 8: Service area selector component

**Files:**
- Create: `src/components/ui/service-area-selector.tsx`

**Step 1: Build the component**

A client component for selecting postal codes/municipalities as service areas:
1. Search input that queries `postal_codes` table
2. Can search by postal code or city/municipality name
3. "Add entire municipality" button — adds all postal codes in that municipality
4. Shows selected areas as removable chips
5. Groups display by municipality

```typescript
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, MapPin, Search } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";

interface ServiceAreaSelectorProps {
  selectedPostalCodes: string[];
  onChange: (postalCodes: string[]) => void;
  defaultMunicipality?: string; // Pre-select from Brreg
}

export function ServiceAreaSelector({
  selectedPostalCodes,
  onChange,
  defaultMunicipality,
}: ServiceAreaSelectorProps) {
  // Search postal_codes table by postal code or city_name/municipality
  // Show results as clickable items
  // "Legg til hele kommunen" button for municipality-level selection
  // Display selected as grouped chips by municipality
  // Remove individual or by municipality

  // Implementation details:
  // - Query: supabase.from("postal_codes").select("*").or(`postal_code.like.${q}%,city_name.ilike.%${q}%,municipality.ilike.%${q}%`).limit(20)
  // - On mount, if defaultMunicipality, auto-select all postal codes in that municipality
  // - Group selected codes by municipality for display
  // - Show count per municipality: "Oslo (142 postnumre)" with expand/collapse
}
```

The component should be ~150-200 lines. Key UX:
- Input with search icon
- Dropdown results showing "0150 OSLO (Oslo kommune)"
- Button per result: "Legg til" or "Legg til hele Oslo kommune"
- Selected area: chips showing "Oslo kommune (142)" with X to remove all

**Step 2: Commit**

```bash
git add src/components/ui/service-area-selector.tsx
git commit -m "feat: add ServiceAreaSelector component"
```

---

### Task 9: Update bedriftsregistrering with service areas and locked Brreg

**Files:**
- Modify: `src/app/registrer-bedrift/page.tsx` (step 4, ~line 916)

**Step 1: Update Step 4 (Sted) UI**

Replace the current location section with:
1. **Offisiell adresse** (read-only, from Brreg) — show `brreg_address`, `brreg_postal_code`, `brreg_city` as locked fields
2. **Besøksadresse** (optional) — `PostalCodeInput` + address field
3. **Dekningsområde** — `ServiceAreaSelector` with `defaultMunicipality` from Brreg

Add state for `serviceAreaPostalCodes: string[]`.

**Step 2: Update form submission**

In `registrer-bedrift/page.tsx`, add `service_area_postal_codes` to form data sent to server action.

**Step 3: Update registerBusiness server action**

Modify: `src/lib/actions/business.ts`

After business upsert (line 170), insert service area rows:

```typescript
// Insert service areas
const serviceAreaCodes = JSON.parse(
  (formData.get("service_area_postal_codes") as string) || "[]"
) as string[];

if (serviceAreaCodes.length > 0 && business) {
  const businessId = (business as { id: string }).id;

  // Clear existing service areas
  await (supabase as any)
    .from("business_service_areas")
    .delete()
    .eq("business_id", businessId);

  // Insert new ones in batches of 500
  for (let i = 0; i < serviceAreaCodes.length; i += 500) {
    const batch = serviceAreaCodes.slice(i, i + 500).map((pc) => ({
      business_id: businessId,
      postal_code: pc,
    }));
    await (supabase as any)
      .from("business_service_areas")
      .insert(batch);
  }
}
```

**Step 4: Validate at least 1 service area**

Add validation in the wizard's canProceed for step 4: `serviceAreaPostalCodes.length > 0`.

**Step 5: Commit**

```bash
git add src/app/registrer-bedrift/page.tsx src/lib/actions/business.ts
git commit -m "feat: add service areas and locked Brreg address to business registration"
```

---

### Task 10: Job editing — server action

**Files:**
- Modify: `src/lib/actions/jobs.ts`

**Step 1: Add updateJob server action**

```typescript
export async function updateJob(jobId: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership
  const { data: existingJob } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!existingJob || existingJob.consumer_id !== user.id) {
    return { error: "Ingen tilgang" };
  }

  if (existingJob.status !== "open") {
    return { error: "Kan kun redigere åpne jobber" };
  }

  // Check if job has bids
  const { count: bidCount } = await supabase
    .from("bids")
    .select("id", { count: "exact", head: true })
    .eq("job_id", jobId);

  const hasBids = (bidCount ?? 0) > 0;

  // Parse form data
  const categoryIdsRaw = formData.get("category_ids");
  let categoryIds: string[] = [];
  try {
    categoryIds = JSON.parse(categoryIdsRaw as string);
  } catch {
    return { error: "Ugyldig kategori-data" };
  }

  // Build update object based on bid status
  const updateData: Record<string, unknown> = {
    description: formData.get("description"),
  };

  if (!hasBids) {
    // Full edit allowed
    updateData.title = formData.get("title");
    updateData.city = formData.get("city");
    updateData.postal_code = formData.get("postal_code");
    updateData.address = formData.get("address") || null;
    updateData.budget_min = formData.get("budget_min") || null;
    updateData.budget_max = formData.get("budget_max") || null;
    updateData.deadline = formData.get("deadline") || null;
    updateData.category_id = categoryIds[0];
  }

  // Validate
  const raw = {
    title: updateData.title ?? existingJob.title,
    description: updateData.description,
    category_ids: hasBids ? ["placeholder-uuid"] : categoryIds, // Skip category validation if locked
    city: updateData.city ?? existingJob.city,
    postal_code: updateData.postal_code ?? existingJob.postal_code,
    address: updateData.address,
    budget_min: updateData.budget_min,
    budget_max: updateData.budget_max,
    deadline: updateData.deadline,
  };

  // Only validate editable fields
  // For simplicity, validate description always
  if (typeof raw.description === "string" && (raw.description.length < 20 || raw.description.length > 2000)) {
    return { error: "Beskrivelse må være mellom 20 og 2000 tegn" };
  }

  const { error: updateError } = await supabase
    .from("jobs")
    .update(updateData)
    .eq("id", jobId);

  if (updateError) {
    return { error: "Kunne ikke oppdatere jobben. Prøv igjen." };
  }

  // Update categories if not locked
  if (!hasBids && categoryIds.length > 0) {
    await supabase.from("job_categories").delete().eq("job_id", jobId);
    await supabase.from("job_categories").insert(
      categoryIds.map((catId) => ({ job_id: jobId, category_id: catId }))
    );
  }

  // Handle images
  const imagePaths = formData.getAll("image_paths") as string[];
  if (imagePaths.length > 0) {
    // Get existing images
    const { data: existingImages } = await supabase
      .from("job_images")
      .select("storage_path")
      .eq("job_id", jobId);

    const existingPaths = new Set((existingImages ?? []).map((i) => i.storage_path));
    const newPaths = imagePaths.filter((p) => !existingPaths.has(p));

    if (newPaths.length > 0) {
      await supabase.from("job_images").insert(
        newPaths.map((path, i) => ({
          job_id: jobId,
          storage_path: path,
          sort_order: (existingImages?.length ?? 0) + i,
        }))
      );
    }
  }

  revalidatePath(`/mine-jobber/${jobId}`);
  revalidatePath("/finn-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}
```

**Step 2: Add getJobForEdit helper**

```typescript
export async function getJobForEdit(jobId: string) {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: job } = await supabase
    .from("jobs")
    .select("id, title, description, city, postal_code, address, budget_min, budget_max, deadline, status, consumer_id")
    .eq("id", jobId)
    .single();

  if (!job || job.consumer_id !== user.id || job.status !== "open") return null;

  const { data: jobCategories } = await supabase
    .from("job_categories")
    .select("category_id")
    .eq("job_id", jobId);

  const { data: jobImages } = await supabase
    .from("job_images")
    .select("id, storage_path, sort_order")
    .eq("job_id", jobId)
    .order("sort_order");

  const { count: bidCount } = await supabase
    .from("bids")
    .select("id", { count: "exact", head: true })
    .eq("job_id", jobId);

  return {
    ...job,
    category_ids: jobCategories?.map((c) => c.category_id) ?? [],
    images: jobImages ?? [],
    hasBids: (bidCount ?? 0) > 0,
  };
}
```

**Step 3: Commit**

```bash
git add src/lib/actions/jobs.ts
git commit -m "feat: add updateJob and getJobForEdit server actions"
```

---

### Task 11: Job editing — page and UI

**Files:**
- Create: `src/app/(dashboard)/mine-jobber/[id]/rediger/page.tsx`
- Modify: `src/app/(dashboard)/mine-jobber/[id]/page.tsx` (add "Rediger" button)

**Step 1: Create the edit page**

Server component that:
1. Calls `getJobForEdit(id)` to get job data + hasBids flag
2. Renders the opprett-jobb wizard client component in edit mode
3. If job not found or not editable, show 404

The edit page should reuse the wizard component from `src/app/opprett-jobb/client.tsx`. To do this, the wizard client component needs to accept optional `initialData` and `editMode` props. This requires refactoring the wizard to support both create and edit modes.

Alternatively, create a simpler edit form (not full wizard) that shows all fields in a single page with disabled states for locked fields.

**Recommended approach:** Create a dedicated edit form component. The wizard UX (steps 1-4) is great for creation but overkill for editing. A single-page form with sections is better for edits.

The edit page should:
- Show all fields in sections (categories, details, location, budget)
- If `hasBids`: disable title, location, categories, budget fields with tooltip
- Description and images always editable
- Use `PostalCodeInput` for location
- Submit calls `updateJob` server action

**Step 2: Add "Rediger" button to mine-jobber detail page**

In `src/app/(dashboard)/mine-jobber/[id]/page.tsx`, add a "Rediger" button next to existing JobStatusActions (line 148), visible only when `job.status === "open"`:

```tsx
{job.status === "open" && (
  <Button variant="outline" asChild>
    <Link href={`/mine-jobber/${job.id}/rediger`}>
      <Pencil className="mr-2 h-4 w-4" />
      Rediger
    </Link>
  </Button>
)}
```

**Step 3: Commit**

```bash
git add src/app/(dashboard)/mine-jobber/[id]/rediger/page.tsx src/app/(dashboard)/mine-jobber/[id]/page.tsx
git commit -m "feat: add job editing page with bid-based field restrictions"
```

---

### Task 12: Update finn-handverker with postal code filter

**Files:**
- Modify: `src/app/finn-handverker/page.tsx`

**Step 1: Add postal code filter to hero search**

This is a stretch goal. The current finn-handverker page is a landing page that links to opprett-jobb. To add business filtering by postal code, we'd need a business search/listing page that doesn't exist yet.

**Recommended approach:** Add a simple postal code input to the hero section that passes the value as a query param to a future business listing page. For now, focus on the matching RPCs which already handle location scoring — businesses will see relevant local jobs automatically.

**Alternative:** Skip this task for now. The matching RPCs (Task 3) already prioritize businesses by service area proximity. The most impactful features are the postal code database, service areas, and job editing.

**Step 2: Commit (if changes made)**

```bash
git add src/app/finn-handverker/page.tsx
git commit -m "feat: add postal code filter to finn-handverker"
```

---

## Task Dependencies

```
Task 1 (postal_codes table)
  ├── Task 2 (service areas table) → depends on Task 1
  │     ├── Task 3 (update RPCs) → depends on Task 1 + 2
  │     └── Task 8 (service area selector) → depends on Task 2
  │           └── Task 9 (bedrift registration) → depends on Task 8
  ├── Task 4 (database types) → depends on Task 1 + 2
  ├── Task 5 (PostalCodeInput) → depends on Task 1
  │     ├── Task 6 (opprett-jobb wizard) → depends on Task 5
  │     └── Task 11 (job edit page) → depends on Task 5 + 10
  └── Task 7 (Zod validation) → no-op, skip

Task 10 (job edit server action) → independent, no dependencies
Task 12 (finn-handverker filter) → stretch goal, depends on Task 5
```

**Suggested execution order:** 1 → 2 → 4 → 3 → 5 → 6 → 8 → 9 → 10 → 11 → 12

**Parallelizable pairs:**
- Task 5 + Task 8 (PostalCodeInput + ServiceAreaSelector, both depend on Task 1/2)
- Task 3 + Task 4 (RPCs + types, both depend on Task 1/2)
- Task 10 (job edit action, independent)
