"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateJobStatus(
  jobId: string,
  newStatus: "completed" | "cancelled"
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership
  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Jobb ikke funnet" };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };

  // Validate status transition
  const validTransitions: Record<string, string[]> = {
    open: ["cancelled"],
    in_progress: ["completed", "cancelled"],
  };

  if (!validTransitions[job.status]?.includes(newStatus)) {
    return { error: "Ugyldig statusendring" };
  }

  const { error } = await supabase
    .from("jobs")
    .update({ status: newStatus })
    .eq("id", jobId);

  if (error) return { error: "Kunne ikke oppdatere status" };

  revalidatePath(`/mine-jobber/${jobId}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}
