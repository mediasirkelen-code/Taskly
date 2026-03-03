"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { reviewSchema } from "@/lib/validations";

export async function submitReview(jobId: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate input
  const raw = {
    rating: formData.get("rating"),
    comment: formData.get("comment") || undefined,
  };

  const result = reviewSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Verify user owns the job and job is completed
  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (job.status !== "completed")
    return { error: "Oppdraget må være fullført før du kan gi en vurdering" };

  // Get accepted bid to find business_id
  const { data: bid } = await supabase
    .from("bids")
    .select("business_id")
    .eq("job_id", jobId)
    .eq("status", "accepted")
    .single();

  if (!bid) return { error: "Ingen akseptert anbud funnet for dette oppdraget" };

  // Check no existing review
  const { data: existingReview } = await supabase
    .from("reviews")
    .select("id")
    .eq("job_id", jobId)
    .eq("reviewer_id", user.id)
    .maybeSingle();

  if (existingReview) return { error: "Du har allerede gitt en vurdering for dette oppdraget" };

  // Insert review
  const { error } = await supabase.from("reviews").insert({
    job_id: jobId,
    reviewer_id: user.id,
    business_id: bid.business_id,
    rating: result.data.rating,
    comment: result.data.comment ?? null,
  });

  if (error) {
    console.error("submitReview error:", error);
    return { error: "Kunne ikke sende vurdering. Prøv igjen." };
  }

  revalidatePath(`/mine-jobber/${jobId}`);
  return { success: true };
}
