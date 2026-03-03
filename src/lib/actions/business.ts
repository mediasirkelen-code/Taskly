"use server";

import { createRequiredClient } from "@/lib/supabase/server";
import { businessProfileSchema } from "@/lib/validations";
import { redirect } from "next/navigation";
import type { Database } from "@/types/database";

type BusinessInsert = Database["public"]["Tables"]["businesses"]["Insert"];
type BusinessCategoryInsert = Database["public"]["Tables"]["business_categories"]["Insert"];

const NOT_CONFIGURED_MSG =
  "Tjenesten er ikke tilgjengelig for øyeblikket. Prøv igjen senere.";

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

  // Upsert business profile (handles retry after partial failure)
  const insertData: BusinessInsert = {
    profile_id: user.id,
    company_name: result.data.company_name,
    org_number: result.data.org_number || null,
    description: result.data.description || null,
    city: result.data.city,
    postal_code: result.data.postal_code,
    address: result.data.address || null,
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

  redirect("/dashboard");
}
