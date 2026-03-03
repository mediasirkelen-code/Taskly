"use server";

import { createRequiredClient } from "@/lib/supabase/server";
import { foundingMemberSchema } from "@/lib/validations";

export async function submitFoundingMember(formData: FormData) {
  const supabase = await createRequiredClient();
  if (!supabase) {
    return { error: "Tjenesten er ikke tilgjengelig for øyeblikket." };
  }

  const raw = {
    full_name: formData.get("full_name") as string,
    email: formData.get("email") as string,
    company_name: (formData.get("company_name") as string) || "",
    phone: (formData.get("phone") as string) || "",
    city: (formData.get("city") as string) || "",
    trade_categories: JSON.parse(
      (formData.get("trade_categories") as string) || "[]"
    ) as string[],
    referral_source: (formData.get("referral_source") as string) || "",
  };

  const result = foundingMemberSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("founding_members")
    .insert({
      full_name: result.data.full_name,
      email: result.data.email,
      company_name: result.data.company_name || null,
      phone: result.data.phone || null,
      city: result.data.city || null,
      trade_categories: result.data.trade_categories.length > 0
        ? result.data.trade_categories
        : null,
      referral_source: result.data.referral_source || null,
    });

  if (error) {
    if ((error as { code?: string }).code === "23505") {
      return { error: "Denne e-postadressen er allerede registrert." };
    }
    return { error: (error as { message: string }).message };
  }

  return { success: true };
}
