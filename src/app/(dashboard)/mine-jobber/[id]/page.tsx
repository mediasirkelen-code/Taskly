import { notFound, redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BidStatusBadge } from "@/components/jobs/bid-status-badge";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Clock, Gavel, ArrowLeft, Star, RefreshCw, Pencil, Layers } from "lucide-react";
import Link from "next/link";
import { BidActions } from "./bid-actions";
import { JobStatusActions } from "./job-status-actions";
import { ReviewSection } from "./review-section";
import type { BidStatus } from "@/types/database";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createDashboardClient();
  const { data: job } = await supabase.from("jobs").select("title").eq("id", id).single();
  return { title: job ? `${job.title} — Taskly` : "Jobb — Taskly" };
}

export default async function MineJobberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createDashboardClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch job — verify ownership
  const { data: job } = await supabase
    .from("jobs")
    .select(`
      id, title, description, city, postal_code, address,
      budget_min, budget_max, deadline, status, created_at,
      consumer_id, category_id, is_multi_part,
      categories(name, slug)
    `)
    .eq("id", id)
    .single();

  if (!job) notFound();
  if (job.consumer_id !== user.id) redirect("/mine-jobber");

  // Fetch job parts if multi-part
  let jobParts: Array<{
    id: string;
    category_id: string;
    description: string;
    budget_min: number | null;
    budget_max: number | null;
    status: string;
    sort_order: number;
    categories: { name: string; slug: string };
  }> = [];

  if (job.is_multi_part) {
    const { data: parts } = await supabase
      .from("job_parts")
      .select("id, category_id, description, budget_min, budget_max, status, sort_order, categories(name, slug)")
      .eq("job_id", id)
      .order("sort_order");

    jobParts = (parts ?? []) as typeof jobParts;
  }

  // Fetch bids with business info
  const { data: bids } = await supabase
    .from("bids")
    .select(`
      id, amount, description, estimated_days, status, created_at,
      businesses!inner(id, company_name, avg_rating, total_reviews,
        profiles!businesses_profile_id_fkey(full_name, avatar_url)
      )
    `)
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  // Fetch conversations for this job
  const { data: jobConversations } = await supabase
    .from("conversations")
    .select("id, business_id")
    .eq("job_id", id);

  const conversationMap = new Map<string, string>();
  (jobConversations ?? []).forEach((c) => {
    conversationMap.set(c.business_id, c.id);
  });

  // Fetch review data if job is completed
  let existingReview: { rating: number; comment: string | null; created_at: string } | undefined;
  let acceptedBusiness: { id: string; company_name: string } | undefined;

  if (job.status === "completed") {
    const { data: review } = await supabase
      .from("reviews")
      .select("rating, comment, created_at")
      .eq("job_id", id)
      .eq("reviewer_id", user.id)
      .maybeSingle();

    if (review) {
      existingReview = review;
    }

    // Find accepted bid to get business info
    const { data: acceptedBid } = await supabase
      .from("bids")
      .select("businesses!inner(id, company_name)")
      .eq("job_id", id)
      .eq("status", "accepted")
      .single();

    if (acceptedBid) {
      const biz = acceptedBid.businesses as unknown as { id: string; company_name: string };
      acceptedBusiness = biz;
    }
  }

  const categories = job.categories as unknown as { name: string; slug: string } | null;

  const statusLabel: Record<string, string> = {
    open: "\u00c5pen", in_progress: "I gang", completed: "Fullf\u00f8rt",
    cancelled: "Kansellert", draft: "Utkast",
  };

  const formatBudget = (min: number | null, max: number | null) => {
    const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
    if (min && max) return `${fmt(min)}\u2013${fmt(max)} kr`;
    if (max) return `Inntil ${fmt(max)} kr`;
    if (min) return `Fra ${fmt(min)} kr`;
    return "Ikke oppgitt";
  };

  return (
    <div className="space-y-6">
      <Link
        href="/mine-jobber"
        className="inline-flex items-center gap-1.5 text-sm text-dim hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til mine jobber
      </Link>

      {/* Job header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-dim">
            <Badge variant="outline">{statusLabel[job.status] ?? job.status}</Badge>
            {categories?.name && <Badge variant="secondary">{categories.name}</Badge>}
            {job.city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />{job.city}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(job.created_at).toLocaleDateString("nb-NO", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <JobStatusActions jobId={job.id} status={job.status} />
          {job.status === "open" && (
            <Button variant="outline" asChild>
              <Link href={`/mine-jobber/${job.id}/rediger`}>
                <Pencil className="mr-2 h-4 w-4" />
                Rediger
              </Link>
            </Button>
          )}
          {job.status === "cancelled" && (
            <Button asChild>
              <Link href={`/opprett-jobb?from=${job.id}`}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Publiser på nytt
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Description + budget */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-0">
            <CardContent className="p-5 space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Beskrivelse</h2>
                <p className="mt-2 whitespace-pre-wrap text-dim leading-relaxed">
                  {job.description}
                </p>
              </div>
              <Separator />
              <div className="flex flex-wrap gap-6 text-sm">
                <div>
                  <p className="text-dim">Budsjett</p>
                  <p className="font-semibold">{formatBudget(job.budget_min, job.budget_max)}</p>
                </div>
                {job.deadline && (
                  <div>
                    <p className="text-dim">Frist</p>
                    <p className="font-semibold">
                      {new Date(job.deadline).toLocaleDateString("nb-NO", {
                        day: "numeric", month: "long",
                      })}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bid summary sidebar */}
        <div>
          <Card className="p-0">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Gavel className="h-5 w-5 text-navy-600" />
                <h2 className="text-lg font-semibold">{(bids ?? []).length} anbud</h2>
              </div>
              {(bids ?? []).length === 0 ? (
                <p className="text-sm text-dim">
                  Ingen anbud mottatt enn\u00e5. H\u00e5ndverkere kan se jobben din og sende tilbud.
                </p>
              ) : (
                <p className="text-sm text-dim">
                  Se anbud nedenfor og velg den h\u00e5ndverkeren du \u00f8nsker.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Job parts (multi-part) */}
      {job.is_multi_part && jobParts.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Layers className="h-5 w-5 text-navy-600" />
            <h2 className="text-lg font-semibold">Deljobber ({jobParts.length})</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {jobParts.map((part) => {
              const partCat = part.categories as unknown as { name: string; slug: string };
              const partStatusLabel: Record<string, string> = {
                open: "Åpen", in_progress: "I gang", completed: "Fullført", cancelled: "Kansellert",
              };
              const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
              return (
                <Card key={part.id} className="p-0">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">{partCat?.name}</Badge>
                      <Badge variant="outline" className="text-xs">{partStatusLabel[part.status] ?? part.status}</Badge>
                    </div>
                    <p className="text-sm text-dim line-clamp-3">{part.description}</p>
                    {(part.budget_min || part.budget_max) && (
                      <p className="text-sm font-bold text-navy-600 mt-2">
                        {part.budget_min && part.budget_max
                          ? `${fmt(part.budget_min)}–${fmt(part.budget_max)} kr`
                          : part.budget_min
                            ? `Fra ${fmt(part.budget_min)} kr`
                            : `Inntil ${fmt(part.budget_max!)} kr`}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Bids list */}
      {bids && bids.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Mottatte anbud</h2>
          <div className="space-y-3">
            {(bids as Array<{
              id: string; amount: number; description: string | null;
              estimated_days: number | null; status: string; created_at: string;
              businesses: unknown;
            }>).map((bid) => {
              const biz = bid.businesses as unknown as {
                id: string; company_name: string; avg_rating: number; total_reviews: number;
                profiles: { full_name: string | null; avatar_url: string | null };
              };
              const initials = biz.company_name
                .split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

              return (
                <Card
                  key={bid.id}
                  className={`p-0 transition-shadow hover:shadow-md ${
                    bid.status === "accepted" ? "ring-2 ring-navy-600" : ""
                  }`}
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-3 min-w-0 flex-1">
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarImage src={biz.profiles?.avatar_url ?? undefined} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-semibold">{biz.company_name}</p>
                          <div className="flex items-center gap-2 text-xs text-dim">
                            {biz.avg_rating > 0 && (
                              <span className="flex items-center gap-0.5">
                                <Star className="h-3 w-3 fill-coral-500 text-coral-500" />
                                {biz.avg_rating.toFixed(1)} ({biz.total_reviews})
                              </span>
                            )}
                          </div>
                          {bid.description && (
                            <p className="mt-2 text-sm text-dim line-clamp-2">
                              {bid.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <p className="text-xl font-bold text-navy-600">
                          {Number(bid.amount).toLocaleString("nb-NO")} kr
                        </p>
                        {bid.estimated_days && (
                          <span className="flex items-center gap-1 text-xs text-dim">
                            <Clock className="h-3 w-3" />
                            {bid.estimated_days} dager
                          </span>
                        )}
                        <BidStatusBadge status={bid.status as BidStatus} />
                        <BidActions bidId={bid.id} status={bid.status} />
                        {(() => {
                          const convId = conversationMap.get(biz.id);
                          return convId ? (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/meldinger/${convId}`}>Send melding</Link>
                            </Button>
                          ) : null;
                        })()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Review section for completed jobs */}
      {job.status === "completed" && acceptedBusiness && (
        <section>
          <ReviewSection
            jobId={job.id}
            businessName={acceptedBusiness.company_name}
            existingReview={existingReview}
          />
        </section>
      )}
    </div>
  );
}
