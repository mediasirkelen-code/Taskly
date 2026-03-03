"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileUpdateSchema, passwordUpdateSchema } from "@/lib/validations";
import { lookupBrreg } from "@/lib/actions/brreg";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const raw = {
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
  };

  const result = profileUpdateSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: result.data.full_name,
      phone: result.data.phone || null,
    })
    .eq("id", user.id);

  if (error) {
    console.error("updateProfile error:", error);
    return { error: "Kunne ikke oppdatere profilen. Prøv igjen." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateBusinessProfile(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const companyName = formData.get("company_name") as string;
  const description = formData.get("description") as string;
  const city = formData.get("city") as string;
  const postalCode = formData.get("postal_code") as string;
  const categoryIdsJson = formData.get("category_ids") as string;
  const newOrgNumber = formData.has("org_number")
    ? (formData.get("org_number") as string)?.trim() || null
    : undefined;

  let categoryIds: string[] = [];
  try {
    const parsed = JSON.parse(categoryIdsJson || "[]");
    if (!Array.isArray(parsed) || !parsed.every((id: unknown) => typeof id === "string")) {
      return { error: "Ugyldige kategorier" };
    }
    categoryIds = parsed;
  } catch {
    return { error: "Ugyldige kategorier" };
  }

  if (!companyName || companyName.trim().length < 2) {
    return { error: "Firmanavn må være minst 2 tegn" };
  }
  if (description && description.trim().length > 1000) {
    return { error: "Beskrivelse kan ikke være lengre enn 1000 tegn" };
  }
  if (!city || city.trim().length < 1) {
    return { error: "By er påkrevd" };
  }
  if (!postalCode || !/^\d{4}$/.test(postalCode)) {
    return { error: "Postnummer må være 4 siffer" };
  }
  if (categoryIds.length === 0) {
    return { error: "Velg minst én kategori" };
  }

  // Find user's business
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Resolve category UUIDs from slugs BEFORE any mutations
  const { data: categories } = await supabase
    .from("categories")
    .select("id, slug")
    .in("slug", categoryIds);

  if (!categories || categories.length === 0) {
    return { error: "Ingen gyldige kategorier funnet" };
  }

  const categoryRows = categories.map((cat) => ({
    business_id: business.id,
    category_id: cat.id,
  }));

  // Handle org_number update (with brreg validation + uniqueness check)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = {
    company_name: companyName.trim(),
    description: description?.trim() || null,
    city: city.trim(),
    postal_code: postalCode.trim(),
  };

  if (newOrgNumber !== undefined && newOrgNumber !== null && /^\d{9}$/.test(newOrgNumber)) {
    // Uniqueness check
    const { data: existingBiz } = await supabase
      .from("businesses")
      .select("id")
      .eq("org_number", newOrgNumber)
      .neq("id", business.id)
      .maybeSingle();

    if (existingBiz) {
      return { error: "Dette organisasjonsnummeret er allerede registrert av en annen bedrift." };
    }

    // Brreg lookup for verification
    const brregResult = await lookupBrreg(newOrgNumber);
    if (brregResult.success) {
      updateData.org_number = newOrgNumber;
      updateData.verification_status = "pending";
      updateData.brreg_company_name = brregResult.data.company_name;
      updateData.brreg_address = brregResult.data.address;
      updateData.brreg_postal_code = brregResult.data.postal_code;
      updateData.brreg_city = brregResult.data.city;
      updateData.brreg_org_form = brregResult.data.org_form;
      updateData.brreg_fetched_at = new Date().toISOString();
      updateData.rejection_reason = null;
    } else {
      return { error: brregResult.error };
    }
  }

  // Update business record
  const { error: updateError } = await supabase
    .from("businesses")
    .update(updateData)
    .eq("id", business.id);

  if (updateError) {
    console.error("updateBusinessProfile error:", updateError);
    return { error: "Kunne ikke oppdatere bedriftsprofilen. Prøv igjen." };
  }

  // Replace business categories (delete then insert)
  const { error: deleteError } = await supabase
    .from("business_categories")
    .delete()
    .eq("business_id", business.id);

  if (deleteError) {
    console.error("deleteBusinessCategories error:", deleteError);
    return { error: "Kunne ikke oppdatere kategorier. Prøv igjen." };
  }

  const { error: insertError } = await supabase
    .from("business_categories")
    .insert(categoryRows);

  if (insertError) {
    console.error("insertBusinessCategories error:", insertError);
    return { error: "Kunne ikke oppdatere kategorier. Prøv igjen." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const raw = {
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const result = passwordUpdateSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  });

  if (error) {
    console.error("updatePassword error:", error);
    return { error: "Kunne ikke endre passordet. Prøv igjen." };
  }

  return { success: true };
}

export async function updateAvatar(avatarUrl: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate that the URL points to our own Supabase Storage bucket
  const expectedOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL + "/storage/v1/object/public/avatars/";
  if (!avatarUrl.startsWith(expectedOrigin)) {
    return { error: "Ugyldig bilde-URL" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: avatarUrl })
    .eq("id", user.id);

  if (error) {
    console.error("updateAvatar error:", error);
    return { error: "Kunne ikke oppdatere profilbildet. Prøv igjen." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
