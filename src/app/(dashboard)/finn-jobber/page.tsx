import { Suspense } from "react";
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JobGridSkeleton } from "@/components/jobs/job-card-skeleton";
import type { JobCardData } from "@/components/jobs/job-card";
import { FinnJobberClient } from "./client";

export const metadata = {
  title: "Finn jobber — Taskly",
};

export default async function FinnJobberPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Get business for bookmark status
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) redirect("/registrer-bedrift");

  // Fetch categories from database
  const { data: dbCategories } = await supabase
    .from("categories")
    .select("slug, name")
    .order("name");

  const categories = (dbCategories ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
  }));

  // Fetch ALL open jobs (client-side filtering)
  const { data: rawJobs } = await supabase
    .from("jobs")
    .select(
      `id, title, description, city, postal_code, budget_min, budget_max,
       deadline, created_at, status, category_id,
       categories!inner(id, name, slug),
       profiles!consumer_id(full_name, avatar_url),
       bids(count)`
    )
    .eq("status", "open")
    .order("created_at", { ascending: false });

  // Fetch ALL bookmarks for this business
  const allJobIds = (rawJobs as Array<{ id: string }> | null)?.map((j) => j.id) ?? [];
  const { data: bookmarks } = allJobIds.length
    ? await supabase
        .from("job_bookmarks")
        .select("job_id")
        .eq("business_id", business.id)
        .in("job_id", allJobIds)
    : { data: [] };

  const bookmarkedIds = new Set(
    (bookmarks as { job_id: string }[] | null)?.map((b) => b.job_id) ?? []
  );

  const allJobs: JobCardData[] = ((rawJobs ?? []) as Array<{
    id: string;
    title: string;
    description: string;
    city: string | null;
    postal_code: string | null;
    budget_min: number | null;
    budget_max: number | null;
    deadline: string | null;
    created_at: string;
    status: string;
    category_id: string;
    categories: unknown;
    profiles: unknown;
    bids: unknown;
  }>).map((row) => {
    const cats = row.categories as unknown as { name: string; slug: string };
    const profiles = row.profiles as unknown as {
      full_name: string | null;
      avatar_url: string | null;
    };
    const bids = row.bids as unknown as { count: number }[];

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      city: row.city,
      postal_code: row.postal_code,
      budget_min: row.budget_min,
      budget_max: row.budget_max,
      deadline: row.deadline,
      created_at: row.created_at,
      category_name: cats?.name ?? "Ukjent",
      category_slug: cats?.slug ?? "",
      consumer_name: profiles?.full_name ?? null,
      consumer_avatar: profiles?.avatar_url ?? null,
      bid_count: bids?.[0]?.count ?? 0,
      is_bookmarked: bookmarkedIds.has(row.id),
    };
  });

  // Fetch recommended jobs via RPC
  const { data: matchedData } = await supabase.rpc("match_jobs_to_business", {
    p_business_id: business.id,
    p_limit: 50,
  });

  const recommendedJobs: JobCardData[] = (matchedData ?? []).map(
    (row: Record<string, unknown>) => ({
      id: row.job_id as string,
      title: row.title as string,
      description: row.description as string,
      city: (row.city as string) ?? null,
      postal_code: (row.postal_code as string) ?? null,
      budget_min: (row.budget_min as number) ?? null,
      budget_max: (row.budget_max as number) ?? null,
      deadline: (row.deadline as string) ?? null,
      created_at: row.created_at as string,
      category_name: (row.category_name as string) ?? "Ukjent",
      category_slug: (row.category_slug as string) ?? "",
      consumer_name: (row.consumer_name as string) ?? null,
      consumer_avatar: (row.consumer_avatar as string) ?? null,
      bid_count: Number(row.bid_count ?? 0),
      is_bookmarked: row.is_bookmarked as boolean | undefined,
      match_score: row.total_score as number,
    })
  );

  return (
    <Suspense fallback={<JobGridSkeleton count={12} />}>
      <FinnJobberClient
        allJobs={allJobs}
        recommendedJobs={recommendedJobs}
        categories={categories}
      />
    </Suspense>
  );
}
