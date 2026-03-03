import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Clock,
  Gavel,
  Briefcase,
  PlusCircle,
  ChevronRight,
} from "lucide-react";
import { MineJobberTabs } from "./tabs";

export const metadata = {
  title: "Mine jobber \u2014 Taskly",
};

export default async function MineJobberPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const statusFilter = (params.status as string) || "alle";

  const supabase = await createDashboardClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Verify consumer role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "consumer") redirect("/dashboard");

  // Build query
  let query = supabase
    .from("jobs")
    .select(`
      id, title, description, status, city, postal_code,
      budget_min, budget_max, deadline, created_at,
      categories(name, slug),
      bids(count)
    `)
    .eq("consumer_id", user.id)
    .order("created_at", { ascending: false });

  // Status filter
  if (statusFilter === "active") {
    query = query.in("status", ["open", "in_progress"]);
  } else if (statusFilter === "completed") {
    query = query.eq("status", "completed");
  } else if (statusFilter === "cancelled") {
    query = query.eq("status", "cancelled");
  }

  const { data: jobs } = await query;

  // Count by status for tabs
  const { data: allJobs } = await supabase
    .from("jobs")
    .select("status")
    .eq("consumer_id", user.id);

  const jobsList = (allJobs ?? []) as Array<{ status: string }>;
  const counts = {
    alle: jobsList.length,
    active: jobsList.filter((j) => j.status === "open" || j.status === "in_progress").length,
    completed: jobsList.filter((j) => j.status === "completed").length,
    cancelled: jobsList.filter((j) => j.status === "cancelled").length,
  };

  function formatTimeAgo(dateStr: string) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "I dag";
    if (diffDays === 1) return "I g\u00e5r";
    if (diffDays < 7) return `${diffDays} dager siden`;
    return date.toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
  }

  const statusLabel: Record<string, string> = {
    open: "\u00c5pen",
    in_progress: "I gang",
    completed: "Fullf\u00f8rt",
    cancelled: "Kansellert",
    draft: "Utkast",
  };

  const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    open: "default",
    in_progress: "secondary",
    completed: "outline",
    cancelled: "destructive",
  };

  const statusAccent: Record<string, string> = {
    open: "bg-primary",
    in_progress: "bg-amber-400",
    completed: "bg-green-500",
    cancelled: "bg-muted-foreground/30",
    draft: "bg-muted-foreground/20",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mine jobber</h1>
          <p className="text-sm text-muted-foreground">
            Oversikt over alle dine oppdrag
          </p>
        </div>
        <Button asChild>
          <Link href="/opprett-jobb">
            <PlusCircle className="mr-2 h-4 w-4" />
            Ny jobb
          </Link>
        </Button>
      </div>

      <MineJobberTabs activeStatus={statusFilter} counts={counts} />

      {jobs && jobs.length > 0 ? (
        <Card className="divide-y p-0">
          {(jobs as Array<{
            id: string; title: string; description: string; status: string;
            city: string | null; postal_code: string | null;
            budget_min: number | null; budget_max: number | null;
            deadline: string | null; created_at: string;
            categories: unknown; bids: unknown;
          }>).map((job) => {
            const cats = job.categories as unknown as { name: string; slug: string } | null;
            const bids = job.bids as unknown as { count: number }[];
            const bidCount = bids?.[0]?.count ?? 0;
            const accent = statusAccent[job.status] ?? "bg-muted-foreground/20";

            return (
              <Link
                key={job.id}
                href={`/mine-jobber/${job.id}`}
                className="group flex items-center gap-4 px-4 py-5 transition-colors hover:bg-background sm:px-5"
              >
                {/* Status accent bar */}
                <div className={`h-10 w-1 shrink-0 rounded-full ${accent}`} />

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {job.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {cats?.name && (
                      <Badge variant="secondary" className="text-xs">{cats.name}</Badge>
                    )}
                    {job.city && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />{job.city}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatTimeAgo(job.created_at)}
                    </span>
                  </div>
                </div>

                {/* Status + bids */}
                <div className="flex shrink-0 items-center gap-3">
                  {bidCount > 0 && (
                    <span className="flex items-center gap-1 text-sm font-medium text-primary">
                      <Gavel className="h-3.5 w-3.5" />
                      {bidCount}
                    </span>
                  )}
                  <Badge variant={statusVariant[job.status] ?? "secondary"}>
                    {statusLabel[job.status] ?? job.status}
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground" />
                </div>
              </Link>
            );
          })}
        </Card>
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen jobber</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {statusFilter !== "alle"
              ? "Ingen jobber med denne statusen."
              : "Du har ikke lagt ut noen jobber enn\u00e5."}
          </p>
          <Button asChild className="mt-4">
            <Link href="/opprett-jobb">Legg ut din f\u00f8rste jobb</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
