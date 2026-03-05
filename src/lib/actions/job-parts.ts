"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { multiPartJobSchema } from "@/lib/validations";

export type PartMatchResult = {
  business_id: string;
  profile_id: string;
  company_name: string;
  slug: string | null;
  city: string | null;
  avg_rating: number;
  total_reviews: number;
  verification_status: string;
  total_score: number;
};

export async function createMultiPartJob(input: {
  title: string;
  description: string;
  city: string;
  postal_code: string;
  address?: string;
  deadline?: string;
  parts: {
    category_id: string;
    description: string;
    budget_min?: number;
    budget_max?: number;
  }[];
  image_paths?: string[];
}) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate input
  const result = multiPartJobSchema.safeParse(input);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { parts, ...jobData } = result.data;

  // Aggregate budget from parts
  const budgetMins = parts.map((p) => p.budget_min).filter((v): v is number => v != null);
  const budgetMaxes = parts.map((p) => p.budget_max).filter((v): v is number => v != null);
  const aggregateBudgetMin = budgetMins.length > 0 ? budgetMins.reduce((a, b) => a + b, 0) : null;
  const aggregateBudgetMax = budgetMaxes.length > 0 ? budgetMaxes.reduce((a, b) => a + b, 0) : null;

  // Insert job with is_multi_part = true
  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .insert({
      consumer_id: user.id,
      category_id: parts[0].category_id, // primary = first part
      title: jobData.title,
      description: jobData.description,
      city: jobData.city,
      postal_code: jobData.postal_code,
      address: jobData.address ?? null,
      budget_min: aggregateBudgetMin,
      budget_max: aggregateBudgetMax,
      deadline: jobData.deadline ?? null,
      is_multi_part: true,
      status: "open",
    })
    .select("id")
    .single();

  if (jobError || !job) {
    console.error("createMultiPartJob error:", jobError);
    return { error: "Kunne ikke opprette oppdraget. Prøv igjen." };
  }

  // Insert job_parts
  const partRows = parts.map((part, index) => ({
    job_id: job.id,
    category_id: part.category_id,
    description: part.description,
    budget_min: part.budget_min ?? null,
    budget_max: part.budget_max ?? null,
    sort_order: index,
  }));

  const { error: partsError } = await supabase
    .from("job_parts")
    .insert(partRows);

  if (partsError) {
    console.error("createMultiPartJob parts error:", partsError);
    // Clean up the job if parts fail
    await supabase.from("jobs").delete().eq("id", job.id);
    return { error: "Kunne ikke opprette deljobbene. Prøv igjen." };
  }

  // Insert job_categories junction rows (unique category IDs from parts)
  const uniqueCategoryIds = [...new Set(parts.map((p) => p.category_id))];
  const catRows = uniqueCategoryIds.map((catId) => ({
    job_id: job.id,
    category_id: catId,
  }));

  const { error: catError } = await supabase
    .from("job_categories")
    .insert(catRows);

  if (catError) {
    console.error("createMultiPartJob category insert error:", catError);
  }

  // Insert images if any
  if (input.image_paths && input.image_paths.length > 0) {
    const imageRows = input.image_paths.map((path, index) => ({
      job_id: job.id,
      storage_path: path,
      sort_order: index,
    }));

    const { error: imgError } = await supabase
      .from("job_images")
      .insert(imageRows);

    if (imgError) {
      console.error("createMultiPartJob image insert error:", imgError);
    }
  }

  revalidatePath("/finn-jobber");
  revalidatePath("/dashboard");
  return { success: true, jobId: job.id };
}

export async function updateJobPartStatus(
  partId: string,
  status: "completed" | "cancelled"
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Fetch part and verify ownership via parent job
  const { data: part } = await supabase
    .from("job_parts")
    .select("id, job_id, status, jobs!inner(consumer_id)")
    .eq("id", partId)
    .single();

  if (!part) return { error: "Deljobb ikke funnet" };

  const job = part.jobs as unknown as { consumer_id: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };

  if (part.status !== "in_progress" && status === "completed") {
    return { error: "Kun deljobber i gang kan fullføres" };
  }

  const { error } = await supabase
    .from("job_parts")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", partId);

  if (error) {
    console.error("updateJobPartStatus error:", error);
    return { error: "Kunne ikke oppdatere deljobben" };
  }

  revalidatePath(`/mine-jobber/${part.job_id}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getPartMatches(jobPartId: string): Promise<{
  matches: PartMatchResult[];
  error?: string;
}> {
  const supabase = await createClient();
  if (!supabase) return { matches: [], error: "Ikke autentisert" };

  const { data, error } = await supabase.rpc("match_businesses_to_job_part", {
    p_job_part_id: jobPartId,
    p_limit: 5,
  });

  if (error) {
    console.error("getPartMatches error:", error);
    return { matches: [], error: "Kunne ikke finne matchende bedrifter" };
  }

  return { matches: (data as PartMatchResult[]) ?? [] };
}

export async function sendPartInvitations(
  jobPartId: string,
  businessIds: string[]
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership
  const { data: part } = await supabase
    .from("job_parts")
    .select("id, job_id, jobs!inner(consumer_id)")
    .eq("id", jobPartId)
    .single();

  if (!part) return { error: "Deljobb ikke funnet" };

  const job = part.jobs as unknown as { consumer_id: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };

  // Insert invitations
  const rows = businessIds.map((bizId) => ({
    job_part_id: jobPartId,
    business_id: bizId,
  }));

  const { error } = await supabase
    .from("job_part_invitations")
    .upsert(rows, { onConflict: "job_part_id,business_id" });

  if (error) {
    console.error("sendPartInvitations error:", error);
    return { error: "Kunne ikke sende invitasjoner" };
  }

  // Send notifications to invited businesses
  for (const bizId of businessIds) {
    // Get profile_id for the business
    const { data: biz } = await supabase
      .from("businesses")
      .select("profile_id")
      .eq("id", bizId)
      .single();

    if (biz) {
      await supabase.from("notifications").insert({
        user_id: biz.profile_id,
        type: "job_match",
        title: "Du er invitert til et oppdrag",
        body: "En oppdragsgiver har invitert deg til å gi anbud på en deljobb.",
        data: { job_id: part.job_id, job_part_id: jobPartId },
      });
    }
  }

  return { success: true };
}
