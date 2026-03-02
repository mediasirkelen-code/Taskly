"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleBookmark(jobId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Resolve business_id
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Check existing bookmark
  const { data: existing } = await supabase
    .from("job_bookmarks")
    .select("id")
    .eq("business_id", business.id)
    .eq("job_id", jobId)
    .maybeSingle();

  if (existing) {
    // Remove bookmark
    const { error } = await supabase
      .from("job_bookmarks")
      .delete()
      .eq("id", existing.id);

    if (error) return { error: "Kunne ikke fjerne bokmerke" };

    revalidatePath("/finn-jobber/lagrede");
    return { bookmarked: false };
  } else {
    // Add bookmark
    const { error } = await supabase.from("job_bookmarks").insert({
      business_id: business.id,
      job_id: jobId,
    });

    if (error) return { error: "Kunne ikke legge til bokmerke" };

    revalidatePath("/finn-jobber/lagrede");
    return { bookmarked: true };
  }
}
