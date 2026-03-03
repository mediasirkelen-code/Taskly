import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { JobGrid } from "@/components/jobs/job-grid";
import { Button } from "@/components/ui/button";
import { Bookmark, ArrowLeft } from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";

export const metadata = {
  title: "Lagrede jobber — Taskly",
};

export default async function SavedJobsPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) redirect("/registrer-bedrift");

  // Fetch bookmarked jobs
  const { data: bookmarks } = await supabase
    .from("job_bookmarks")
    .select(
      `
      job_id,
      jobs!inner(
        id, title, description, city, postal_code, budget_min, budget_max,
        deadline, created_at, status, category_id,
        categories(name, slug),
        profiles!consumer_id(full_name, avatar_url),
        bids(count)
      )
    `
    )
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  const jobs: JobCardData[] = ((bookmarks ?? []) as Array<{
    job_id: string;
    jobs: unknown;
  }>).map((bm) => {
    const job = bm.jobs as unknown as {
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
      categories: { name: string; slug: string };
      profiles: { full_name: string | null; avatar_url: string | null };
      bids: { count: number }[];
    };

    return {
      id: job.id,
      title: job.title,
      description: job.description,
      city: job.city,
      postal_code: job.postal_code,
      budget_min: job.budget_min,
      budget_max: job.budget_max,
      deadline: job.deadline,
      created_at: job.created_at,
      category_name: job.categories?.name ?? "Ukjent",
      category_slug: job.categories?.slug ?? "",
      consumer_name: job.profiles?.full_name ?? null,
      consumer_avatar: job.profiles?.avatar_url ?? null,
      bid_count: job.bids?.[0]?.count ?? 0,
      is_bookmarked: true,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/finn-jobber"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Lagrede jobber</h1>
          <p className="text-sm text-muted-foreground">
            {jobs.length} lagrede oppdrag
          </p>
        </div>
      </div>

      {jobs.length > 0 ? (
        <JobGrid jobs={jobs} />
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <Bookmark className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">
            Ingen lagrede oppdrag
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Klikk på bokmerke-ikonet på en jobb for å lagre den her.
          </p>
          <Button asChild className="mt-4">
            <Link href="/finn-jobber">Utforsk oppdrag</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
