"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AvailabilityStatus } from "@/types/database";

const VALID_STATUSES: AvailabilityStatus[] = ["available", "busy", "unavailable"];

export async function updateAvailability(status: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  if (!VALID_STATUSES.includes(status as AvailabilityStatus)) {
    return { error: "Ugyldig status" };
  }

  const { error } = await supabase
    .from("businesses")
    .update({ availability: status as AvailabilityStatus })
    .eq("profile_id", user.id);

  if (error) {
    console.error("updateAvailability error:", error);
    return { error: "Kunne ikke oppdatere tilgjengelighet" };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
