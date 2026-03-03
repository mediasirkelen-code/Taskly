"use server";

import { createRequiredClient } from "@/lib/supabase/server";
import { businessProfileSchema } from "@/lib/validations";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/utils/slugify";
import { lookupBrreg } from "@/lib/actions/brreg";
import type { Database } from "@/types/database";

type BusinessInsert = Database["public"]["Tables"]["businesses"]["Insert"];
type BusinessCategoryInsert = Database["public"]["Tables"]["business_categories"]["Insert"];

const NOT_CONFIGURED_MSG =
  "Tjenesten er ikke tilgjengelig for øyeblikket. Prøv igjen senere.";

/**
 * Generate a unique slug with collision handling (-2, -3, etc.)
 */
async function generateUniqueSlug(
  supabase: Awaited<ReturnType<typeof createRequiredClient>>,
  companyName: string
): Promise<string> {
  const base = slugify(companyName);
  if (!base) return `bedrift-${Date.now()}`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing } = await (supabase as any)
    .from("businesses")
    .select("slug")
    .like("slug", `${base}%`);

  const existingSlugs = new Set(
    ((existing ?? []) as { slug: string | null }[]).map((r) => r.slug)
  );

  if (!existingSlugs.has(base)) return base;

  let counter = 2;
  while (existingSlugs.has(`${base}-${counter}`)) {
    counter++;
  }
  return `${base}-${counter}`;
}

export async function registerBusiness(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) return { error: NOT_CONFIGURED_MSG };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Du må være innlogget for å registrere en bedrift." };
  }

  const raw = {
    company_name: formData.get("company_name") as string,
    org_number: (formData.get("org_number") as string) || "",
    description: (formData.get("description") as string) || "",
    city: formData.get("city") as string,
    postal_code: formData.get("postal_code") as string,
    address: (formData.get("address") as string) || "",
    category_ids: JSON.parse(
      (formData.get("category_ids") as string) || "[]"
    ) as string[],
  };

  const result = businessProfileSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const orgNumber = result.data.org_number?.trim() || null;

  // Check org_number uniqueness if provided
  if (orgNumber) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: existingBiz } = await (supabase as any)
      .from("businesses")
      .select("id, profile_id")
      .eq("org_number", orgNumber)
      .maybeSingle();

    if (existingBiz && existingBiz.profile_id !== user.id) {
      return {
        error: "Dette organisasjonsnummeret er allerede registrert av en annen bedrift.",
      };
    }
  }

  // Extract BankID/Vipps verification data (if present)
  const verifiedRole = (formData.get("verified_role") as string) || null;
  const verifiedName = (formData.get("verified_name") as string) || null;
  const verifiedBankIdId = (formData.get("verified_bankid_id") as string) || null;
  const verificationMethod = (formData.get("verification_method") as string) || null;
  const hasBankIdVerification = verifiedRole && verifiedName && verifiedBankIdId;

  // Server-side brreg re-validation if org number provided
  let brregData: {
    company_name: string;
    org_form: string;
    address: string;
    postal_code: string;
    city: string;
  } | null = null;
  let verificationStatus: "none" | "pending" | "verified" = "none";

  if (orgNumber && /^\d{9}$/.test(orgNumber)) {
    const brregResult = await lookupBrreg(orgNumber);
    if (brregResult.success) {
      brregData = brregResult.data;
      // Auto-verify if BankID/Vipps verification was completed, otherwise pending for manual review
      verificationStatus = hasBankIdVerification ? "verified" : "pending";
    }
    // If brreg lookup fails, we still allow registration but without verification
  }

  // Resolve category slugs to UUIDs
  let categoryUuids: string[] = [];
  if (result.data.category_ids.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: catRows, error: catLookupError } = await (supabase as any)
      .from("categories")
      .select("id")
      .in("slug", result.data.category_ids);

    if (catLookupError) {
      return { error: catLookupError.message };
    }
    categoryUuids = (catRows as { id: string }[]).map((r) => r.id);
  }

  // Generate unique slug
  const slug = await generateUniqueSlug(supabase, result.data.company_name);

  // Upsert business profile (handles retry after partial failure)
  const insertData: BusinessInsert = {
    profile_id: user.id,
    company_name: result.data.company_name,
    org_number: orgNumber,
    description: result.data.description || null,
    city: result.data.city,
    postal_code: result.data.postal_code,
    address: result.data.address || null,
    slug,
    verification_status: verificationStatus,
    ...(hasBankIdVerification && {
      verified_role: verifiedRole,
      verified_person_name: verifiedName,
      verification_method: verificationMethod,
      bankid_unique_id: verifiedBankIdId,
      verified_at: new Date().toISOString(),
    }),
    ...(brregData && {
      brreg_company_name: brregData.company_name,
      brreg_address: brregData.address,
      brreg_postal_code: brregData.postal_code,
      brreg_city: brregData.city,
      brreg_org_form: brregData.org_form,
      brreg_fetched_at: new Date().toISOString(),
    }),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: business, error: bizError } = await (supabase as any)
    .from("businesses")
    .upsert(insertData, { onConflict: "profile_id" })
    .select("id")
    .single();

  if (bizError) {
    return { error: (bizError as { message: string }).message };
  }

  // Insert business categories
  if (categoryUuids.length > 0 && business) {
    const businessId = (business as { id: string }).id;

    // Clear existing categories (in case of retry)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from("business_categories")
      .delete()
      .eq("business_id", businessId);

    const categoryRows: BusinessCategoryInsert[] = categoryUuids.map(
      (categoryId) => ({
        business_id: businessId,
        category_id: categoryId,
      })
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: catError } = await (supabase as any)
      .from("business_categories")
      .insert(categoryRows);

    if (catError) {
      return { error: catError.message };
    }
  }

  // Insert service areas
  const serviceAreaCodes = JSON.parse(
    (formData.get("service_area_postal_codes") as string) || "[]"
  ) as string[];

  if (serviceAreaCodes.length > 0 && business) {
    const businessId = (business as { id: string }).id;

    // Clear existing service areas (in case of retry/upsert)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from("business_service_areas")
      .delete()
      .eq("business_id", businessId);

    // Insert in batches of 500 (municipalities can have many postal codes)
    for (let i = 0; i < serviceAreaCodes.length; i += 500) {
      const batch = serviceAreaCodes.slice(i, i + 500).map((pc: string) => ({
        business_id: businessId,
        postal_code: pc,
      }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: saError } = await (supabase as any)
        .from("business_service_areas")
        .insert(batch);

      if (saError) {
        return { error: saError.message };
      }
    }
  }

  redirect("/dashboard");
}
