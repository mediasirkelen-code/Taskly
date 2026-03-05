import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { createClient, createDashboardClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BookmarkButton } from "@/components/jobs/bookmark-button";
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  ArrowLeft,
  Layers,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { BidCtaSection } from "./bid-cta-section";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) return { title: "Oppdrag — Taskly" };

  const { data: job } = await supabase
    .from("jobs")
    .select("title")
    .eq("id", id)
    .single();

  return {
    title: job ? `${job.title} — Taskly` : "Oppdrag — Taskly",
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Get business
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) redirect("/registrer-bedrift");

  // Fetch business categories for bid restriction on multi-part jobs
  const { data: businessCategories } = await supabase
    .from("business_categories")
    .select("category_id")
    .eq("business_id", business.id);

  const businessCategoryIds = new Set(
    (businessCategories ?? []).map((bc: { category_id: string }) => bc.category_id)
  );

  // Fetch job with relations
  const { data: job } = await supabase
    .from("jobs")
    .select(
      `
      id, title, description, city, postal_code, address,
      budget_min, budget_max, deadline, status, created_at,
      category_id, is_multi_part,
      categories(name, slug),
      profiles!consumer_id(id, full_name, avatar_url, created_at),
      bids(count)
    `
    )
    .eq("id", id)
    .single();

  if (!job) notFound();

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

  // Fetch images
  const { data: images } = await supabase
    .from("job_images")
    .select("id, storage_path, sort_order")
    .eq("job_id", id)
    .order("sort_order");

  // Fetch existing conversation for this job+business
  const { data: existingConversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", id)
    .eq("business_id", business.id)
    .maybeSingle();

  // Fetch all bids by this business on this job (for multi-part awareness)
  const { data: existingBids } = await supabase
    .from("bids")
    .select("id, job_part_id")
    .eq("job_id", id)
    .eq("business_id", business.id);

  const existingBidPartIds = new Set(
    (existingBids ?? [])
      .map((b: { job_part_id: string | null }) => b.job_part_id)
      .filter((id): id is string => id !== null)
  );
  const hasAnyBid = (existingBids ?? []).length > 0;

  // Compute matching parts for the bid wizard (business has matching category AND no existing bid)
  const matchingPartsForWizard = job.is_multi_part
    ? jobParts
        .filter(
          (p) =>
            businessCategoryIds.has(p.category_id) &&
            !existingBidPartIds.has(p.id)
        )
        .map((p) => {
          const cat = p.categories as unknown as { name: string; slug: string };
          return {
            id: p.id,
            category_id: p.category_id,
            categoryName: cat?.name ?? "",
            categorySlug: cat?.slug ?? "",
            description: p.description,
            budget_min: p.budget_min,
            budget_max: p.budget_max,
          };
        })
    : [];

  const canBid = job.is_multi_part
    ? matchingPartsForWizard.length > 0
    : !hasAnyBid;

  // Check bookmark status
  const { data: bookmark } = await supabase
    .from("job_bookmarks")
    .select("id")
    .eq("job_id", id)
    .eq("business_id", business.id)
    .maybeSingle();

  const categories = job.categories as unknown as { name: string; slug: string };
  const consumer = job.profiles as unknown as {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
  };
  const bids = job.bids as unknown as { count: number }[];
  const bidCount = bids?.[0]?.count ?? 0;
  const isOwnJob = user.id === consumer.id;

  const consumerInitials = consumer.full_name
    ? consumer.full_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const memberSince = new Date(consumer.created_at).toLocaleDateString(
    "nb-NO",
    { month: "long", year: "numeric" }
  );

  const formatBudget = (min: number | null, max: number | null) => {
    const fmt = (n: number) =>
      n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
    if (min && max) return `${fmt(min)}–${fmt(max)} kr`;
    if (max) return `Inntil ${fmt(max)} kr`;
    if (min) return `Fra ${fmt(min)} kr`;
    return "Ikke oppgitt";
  };

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/finn-jobber"
        className="inline-flex items-center gap-1.5 text-sm text-dim hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til jobber
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Main content */}
        <Card className="flex-1 min-w-0 p-0">
          <CardContent className="p-6 space-y-6">
            {/* Title + meta */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-2xl font-bold">{job.title}</h1>
                <BookmarkButton
                  jobId={job.id}
                  initialBookmarked={!!bookmark}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-dim">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Lagt ut{" "}
                  {new Date(job.created_at).toLocaleDateString("nb-NO", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                {job.deadline && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    Frist{" "}
                    {new Date(job.deadline).toLocaleDateString("nb-NO", {
                      day: "numeric",
                      month: "long",
                    })}
                  </span>
                )}
              </div>
            </div>

            {/* Images */}
            {images && images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((img: { id: string; storage_path: string; sort_order: number }) => (
                  <div
                    key={img.id}
                    className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-navy-100"
                  >
                    <Image
                      src={`${supabaseUrl}/storage/v1/object/public/job-images/${img.storage_path}`}
                      alt="Bilde av oppdrag"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, 33vw"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div>
              <h2 className="text-lg font-semibold">Beskrivelse</h2>
              <p className="mt-2 whitespace-pre-wrap text-dim leading-relaxed">
                {job.description}
              </p>
            </div>

            {/* Job parts (multi-part) */}
            {job.is_multi_part && jobParts.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Layers className="h-5 w-5 text-navy-600" />
                  <h2 className="text-lg font-semibold">Deljobber ({jobParts.length})</h2>
                </div>
                <div className="space-y-2">
                  {jobParts.map((part) => {
                    const partCat = part.categories as unknown as { name: string; slug: string };
                    const canBidOnPart = businessCategoryIds.has(part.category_id);
                    const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
                    return (
                      <div key={part.id} className={`rounded-[14px] border border-edge bg-page p-4 ${!canBidOnPart ? 'opacity-60' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Badge variant="secondary" className="text-xs mb-2">{partCat?.name}</Badge>
                            <p className="text-sm text-dim whitespace-pre-wrap">{part.description}</p>
                            {!canBidOnPart && (
                              <p className="mt-2 flex items-center gap-1 text-xs text-muted-navy">
                                <Lock className="size-3" />
                                Ikke innenfor ditt fagområde
                              </p>
                            )}
                          </div>
                          {(part.budget_min || part.budget_max) && (
                            <p className="text-sm font-bold text-navy-600 shrink-0">
                              {part.budget_min && part.budget_max
                                ? `${fmt(part.budget_min)}–${fmt(part.budget_max)} kr`
                                : part.budget_min
                                  ? `Fra ${fmt(part.budget_min)} kr`
                                  : `Inntil ${fmt(part.budget_max!)} kr`}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Detail badges */}
            <div className="flex flex-wrap gap-2">
              {job.is_multi_part && (
                <Badge className="bg-navy-100 text-navy-800 border-navy-200 text-xs">
                  <Layers className="mr-1 h-3 w-3" />
                  {jobParts.length} deler
                </Badge>
              )}
              <Badge variant="secondary">{categories?.name}</Badge>
              {job.city && (
                <Badge variant="outline">
                  <MapPin className="mr-1 h-3 w-3" />
                  {job.city}
                  {job.postal_code && `, ${job.postal_code}`}
                </Badge>
              )}
              <Badge variant="outline">
                <Users className="mr-1 h-3 w-3" />
                {bidCount} anbud
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="w-full space-y-4 lg:w-80 xl:w-96">
          {/* Consumer card */}
          <Card className="p-0">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={consumer.avatar_url ?? undefined} />
                  <AvatarFallback>{consumerInitials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {consumer.full_name || "Anonym bruker"}
                  </p>
                  <p className="text-xs text-dim">
                    Medlem siden {memberSince}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget + CTA */}
          <Card className="p-0">
            <CardContent className="p-5 space-y-4">
              <div>
                <p className="text-sm text-dim">Budsjett</p>
                <p className="text-2xl font-bold text-navy-600">
                  {formatBudget(job.budget_min, job.budget_max)}
                </p>
              </div>

              <Separator />

              <BidCtaSection
                job={{
                  id: job.id,
                  title: job.title,
                  budget_min: job.budget_min,
                  budget_max: job.budget_max,
                  is_multi_part: job.is_multi_part,
                }}
                matchingParts={matchingPartsForWizard}
                canBid={canBid}
                hasAnyBid={hasAnyBid}
                isOwnJob={isOwnJob}
                existingConversationId={existingConversation?.id ?? null}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
