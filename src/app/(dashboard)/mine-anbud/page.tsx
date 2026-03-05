import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BidStatusBadge } from "@/components/jobs/bid-status-badge";
import { MapPin, Clock, Gavel, Layers } from "lucide-react";
import type { BidStatus } from "@/types/database";
import { MineAnbudTabs } from "./tabs";
import { WithdrawButton } from "./withdraw-button";

export const metadata = {
  title: "Mine anbud — Taskly",
};

export default async function MineAnbudPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const statusFilter = (params.status as string) || "alle";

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

  // Build query
  let query = supabase
    .from("bids")
    .select(
      `
      id, amount, description, estimated_days, status, created_at,
      job_part_id,
      jobs!inner(
        id, title, city, postal_code, deadline,
        categories(name, slug)
      ),
      job_parts(
        categories(name, slug)
      )
    `
    )
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  // Status filter
  if (statusFilter && statusFilter !== "alle") {
    query = query.eq("status", statusFilter as BidStatus);
  }

  const { data: bids } = await query;

  // Count by status for tab badges
  const { data: allBids } = await supabase
    .from("bids")
    .select("status")
    .eq("business_id", business.id);

  const bidsList = (allBids ?? []) as Array<{ status: string }>;
  const counts = {
    alle: bidsList.length,
    pending: bidsList.filter((b) => b.status === "pending").length,
    accepted: bidsList.filter((b) => b.status === "accepted").length,
    rejected: bidsList.filter((b) => b.status === "rejected").length,
  };

  // Fetch conversations for this business
  const { data: bizConversations } = await supabase
    .from("conversations")
    .select("id, job_id")
    .eq("business_id", business.id);

  const convByJob = new Map<string, string>();
  (bizConversations ?? []).forEach((c) => {
    convByJob.set(c.job_id, c.id);
  });

  function formatTimeAgo(dateStr: string) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "I dag";
    if (diffDays === 1) return "I går";
    if (diffDays < 7) return `${diffDays} dager siden`;
    return date.toLocaleDateString("nb-NO", {
      day: "numeric",
      month: "short",
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mine anbud</h1>
        <p className="text-sm text-dim">
          Oversikt over alle dine anbud
        </p>
      </div>

      <MineAnbudTabs activeStatus={statusFilter} counts={counts} />

      {/* Bid list */}
      {bids && bids.length > 0 ? (
        <div className="space-y-3">
          {(bids as Array<{
            id: string;
            amount: number;
            description: string | null;
            estimated_days: number | null;
            status: string;
            created_at: string;
            job_part_id: string | null;
            jobs: unknown;
            job_parts: unknown;
          }>).map((bid) => {
            const jobs = bid.jobs as unknown as {
              id: string;
              title: string;
              city: string | null;
              postal_code: string | null;
              deadline: string | null;
              categories: { name: string; slug: string };
            };
            const bidPart = bid.job_parts as unknown as { categories: { name: string; slug: string } } | null;

            return (
              <Card key={bid.id} className="p-0 transition-shadow hover:shadow-md border-sandstone">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/finn-jobber/${jobs.id}`}
                        className="font-semibold hover:text-navy-600 transition-colors"
                      >
                        {jobs.title}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {bidPart?.categories && (
                          <Badge className="bg-navy-100 text-navy-800 border-navy-200 text-xs">
                            <Layers className="mr-1 h-3 w-3" />
                            {bidPart.categories.name}
                          </Badge>
                        )}
                        <Badge variant="secondary" className="text-xs">
                          {jobs.categories?.name}
                        </Badge>
                        {jobs.city && (
                          <span className="flex items-center gap-1 text-xs text-dim">
                            <MapPin className="h-3 w-3" />
                            {jobs.city}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-dim">
                          <Clock className="h-3 w-3" />
                          {formatTimeAgo(bid.created_at)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <p className="text-lg font-bold text-navy-600">
                        {Number(bid.amount).toLocaleString("nb-NO")} kr
                      </p>
                      <BidStatusBadge status={bid.status as BidStatus} />
                      {bid.status === "pending" && (
                        <WithdrawButton bidId={bid.id} />
                      )}
                      {(() => {
                        const convId = convByJob.get(jobs.id);
                        return convId ? (
                          <Link
                            href={`/meldinger/${convId}`}
                            className="text-xs text-navy-600 hover:underline"
                          >
                            Gaa til samtale
                          </Link>
                        ) : null;
                      })()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed p-12 text-center">
          <Gavel className="mx-auto h-12 w-12 text-dim/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen anbud</h3>
          <p className="mt-1 text-sm text-dim">
            {statusFilter !== "alle"
              ? "Ingen anbud med denne statusen."
              : "Du har ikke sendt noen anbud ennå."}
          </p>
          <Link
            href="/finn-jobber"
            className="mt-4 inline-flex items-center text-sm text-navy-600 hover:underline"
          >
            Finn oppdrag å gi anbud på
          </Link>
        </div>
      )}
    </div>
  );
}
