import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { JobGrid } from "@/components/jobs/job-grid";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Gavel, FileText, CheckCircle, Clock, ArrowRight, Sparkles,
  Briefcase, PlusCircle, MapPin, MessageSquare,
} from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";

export const metadata = {
  title: "Dashboard — Taskly",
};

export default async function DashboardPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Check role — consumers get a different dashboard
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "consumer") {
    return <ConsumerDashboard userId={user.id} />;
  }

  const { data: businessRow } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!businessRow) redirect("/registrer-bedrift");

  const businessId = businessRow.id;

  const { data: bizCats } = await supabase
    .from("business_categories")
    .select("category_id")
    .eq("business_id", businessId);

  const businessCategoryIds = bizCats?.map((bc) => bc.category_id) ?? [];

  // Fetch stats in parallel
  const placeholderIds = businessCategoryIds.length > 0
    ? businessCategoryIds
    : ["00000000-0000-0000-0000-000000000000"];

  const [
    totalBidsResult,
    pendingBidsResult,
    acceptedBidsResult,
    latestJobsResult,
  ] = await Promise.all([
    supabase
      .from("bids")
      .select("*", { count: "exact", head: true })
      .eq("business_id", businessId),
    supabase
      .from("bids")
      .select("*", { count: "exact", head: true })
      .eq("business_id", businessId)
      .eq("status", "pending"),
    supabase
      .from("bids")
      .select("*", { count: "exact", head: true })
      .eq("business_id", businessId)
      .eq("status", "accepted"),
    supabase
      .from("jobs")
      .select(
        `id, title, description, city, postal_code, budget_min, budget_max,
         deadline, created_at, status,
         categories!inner(name, slug),
         profiles!consumer_id(full_name, avatar_url),
         bids(count)`
      )
      .eq("status", "open")
      .in("category_id", placeholderIds)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  // AI-matched jobs via RPC
  const { data: matchedData } = await supabase
    .rpc("match_jobs_to_business", {
      p_business_id: businessId,
      p_limit: 4,
    });

  // Transform latest jobs (complex join query needs casts)
  const latestJobs: JobCardData[] = (latestJobsResult.data ?? []).map(
    (row) => {
      const cats = row.categories as unknown as { name: string; slug: string };
      const prof = row.profiles as unknown as { full_name: string | null; avatar_url: string | null };
      const bidAgg = row.bids as unknown as { count: number }[];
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
        consumer_name: prof?.full_name ?? null,
        consumer_avatar: prof?.avatar_url ?? null,
        bid_count: bidAgg?.[0]?.count ?? 0,
      };
    }
  );

  // RPC returns properly typed data
  const matchedJobs: JobCardData[] = (matchedData ?? []).map((row) => ({
    id: row.job_id,
    title: row.title,
    description: row.description,
    city: row.city,
    postal_code: row.postal_code,
    budget_min: row.budget_min,
    budget_max: row.budget_max,
    deadline: row.deadline,
    created_at: row.created_at,
    category_name: row.category_name ?? "Ukjent",
    category_slug: row.category_slug ?? "",
    consumer_name: row.consumer_name ?? null,
    consumer_avatar: row.consumer_avatar ?? null,
    bid_count: Number(row.bid_count ?? 0),
    is_bookmarked: row.is_bookmarked,
    match_score: row.total_score,
  }));

  // Count new jobs in business categories from last 7 days
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count: newJobsCount } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true })
    .eq("status", "open")
    .gte("created_at", weekAgo)
    .in("category_id", placeholderIds);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-dim">
          Oversikt over dine oppdrag og anbud
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Gavel}
          value={totalBidsResult.count ?? 0}
          label="Mine anbud"
        />
        <StatCard
          icon={FileText}
          value={newJobsCount ?? 0}
          label="Nye oppdrag"
        />
        <StatCard
          icon={CheckCircle}
          value={acceptedBidsResult.count ?? 0}
          label="Aksepterte"
        />
        <StatCard
          icon={Clock}
          value={pendingBidsResult.count ?? 0}
          label="Venter på svar"
        />
      </div>

      {/* AI Recommended Jobs */}
      {matchedJobs.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-navy-600" />
              <h2 className="text-lg font-semibold">Oppdrag for deg</h2>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/finn-jobber">
                Se alle
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <JobGrid jobs={matchedJobs} variant="featured" />
        </section>
      )}

      {/* Latest Jobs */}
      {latestJobs.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Nye oppdrag</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/finn-jobber">
                Se alle
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <JobGrid jobs={latestJobs} />
        </section>
      )}

      {/* Empty state */}
      {matchedJobs.length === 0 && latestJobs.length === 0 && (
        <div className="rounded-[14px] border border-dashed p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-dim/50" />
          <h3 className="mt-4 text-lg font-semibold">
            Ingen oppdrag ennå
          </h3>
          <p className="mt-1 text-sm text-dim">
            Det finnes ingen åpne oppdrag i dine kategorier akkurat nå.
          </p>
          <Button asChild className="mt-4">
            <Link href="/finn-jobber">Utforsk alle oppdrag</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Consumer Dashboard
   ───────────────────────────────────────────── */

async function ConsumerDashboard({ userId }: { userId: string }) {
  const supabase = await createDashboardClient();

  // Fetch stats in parallel
  const [activeJobsResult, completedJobsResult, newBidsResult, myJobs] =
    await Promise.all([
      supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .eq("consumer_id", userId)
        .in("status", ["open", "in_progress"]),
      supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .eq("consumer_id", userId)
        .eq("status", "completed"),
      supabase
        .from("bids")
        .select("*, jobs!inner(consumer_id)", { count: "exact", head: true })
        .eq("jobs.consumer_id", userId)
        .eq("status", "pending"),
      supabase
        .from("jobs")
        .select(`
          id, title, status, city, created_at, budget_min, budget_max,
          categories(name),
          bids(count)
        `)
        .eq("consumer_id", userId)
        .in("status", ["open", "in_progress"])
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const activeJobs = (myJobs.data ?? []) as Array<{
    id: string; title: string; status: string; city: string | null;
    created_at: string; budget_min: number | null; budget_max: number | null;
    categories: unknown; bids: unknown;
  }>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Oversikt</h1>
          <p className="text-dim">Dine oppdrag og anbud</p>
        </div>
        <Button asChild>
          <Link href="/opprett-jobb">
            <PlusCircle className="mr-2 h-4 w-4" />
            Legg ut jobb
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Briefcase} value={activeJobsResult.count ?? 0} label="Aktive jobber" />
        <StatCard icon={Gavel} value={newBidsResult.count ?? 0} label="Nye anbud" />
        <StatCard icon={MessageSquare} value={0} label="Uleste meldinger" />
        <StatCard icon={CheckCircle} value={completedJobsResult.count ?? 0} label="Fullførte" />
      </div>

      {/* Active jobs */}
      {activeJobs.length > 0 ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Aktive jobber</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/mine-jobber">
                Se alle <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {activeJobs.map((job) => {
              const cats = job.categories as unknown as { name: string } | null;
              const bids = job.bids as unknown as { count: number }[];
              const bidCount = bids?.[0]?.count ?? 0;
              return (
                <Link
                  key={job.id}
                  href={`/mine-jobber/${job.id}`}
                  className="group block overflow-hidden rounded-[14px] border bg-white shadow-sm transition-all hover:border-coral-600 hover:shadow-md hover:shadow-coral-600/10"
                >
                  {/* Split top bar — 3:1 navy/coral */}
                  <div className="flex h-1">
                    <div className="flex-[3] bg-navy-600" />
                    <div className="flex-1 bg-coral-500" />
                  </div>
                  <div className="flex items-center justify-between px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate group-hover:text-navy-600 transition-colors">{job.title}</p>
                      <div className="mt-1.5 flex items-center gap-2 text-xs text-dim">
                        {cats?.name && <Badge variant="secondary" className="text-xs">{cats.name}</Badge>}
                        {job.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />{job.city}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant={job.status === "open" ? "default" : "secondary"}>
                        {job.status === "open" ? "Åpen" : "I gang"}
                      </Badge>
                      {bidCount > 0 && (
                        <span className="flex items-center gap-1 text-sm font-medium text-navy-600">
                          <Gavel className="h-3.5 w-3.5" />
                          {bidCount}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="rounded-[14px] border border-dashed p-12 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-dim/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen aktive jobber</h3>
          <p className="mt-1 text-sm text-dim">
            Legg ut en jobb for å få tilbud fra håndverkere.
          </p>
          <Button asChild className="mt-4">
            <Link href="/opprett-jobb">Legg ut jobb</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
