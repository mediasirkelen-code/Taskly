import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { createClient, createDashboardClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BookmarkButton } from "@/components/jobs/bookmark-button";
import { BidStatusBadge } from "@/components/jobs/bid-status-badge";
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { JobDetailBidSection } from "./bid-section";
import { AskQuestionButton } from "./ask-question-button";
import type { BidStatus } from "@/types/database";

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

  // Fetch job with relations
  const { data: job } = await supabase
    .from("jobs")
    .select(
      `
      id, title, description, city, postal_code, address,
      budget_min, budget_max, deadline, status, created_at,
      category_id,
      categories(name, slug),
      profiles!consumer_id(id, full_name, avatar_url, created_at),
      bids(count)
    `
    )
    .eq("id", id)
    .single();

  if (!job) notFound();

  // Fetch images
  const { data: images } = await supabase
    .from("job_images")
    .select("id, storage_path, sort_order")
    .eq("job_id", id)
    .order("sort_order");

  // Check if business already bid
  const { data: existingBid } = await supabase
    .from("bids")
    .select("id, amount, description, estimated_days, status, created_at")
    .eq("job_id", id)
    .eq("business_id", business.id)
    .maybeSingle();

  // Fetch existing conversation for this job+business
  const { data: existingConversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", id)
    .eq("business_id", business.id)
    .maybeSingle();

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
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til jobber
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Title + meta */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-bold">{job.title}</h1>
              <BookmarkButton
                jobId={job.id}
                initialBookmarked={!!bookmark}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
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
                  className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted"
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
            <p className="mt-2 whitespace-pre-wrap text-muted-foreground leading-relaxed">
              {job.description}
            </p>
          </div>

          {/* Detail badges */}
          <div className="flex flex-wrap gap-2">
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
        </div>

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
                  <p className="text-xs text-muted-foreground">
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
                <p className="text-sm text-muted-foreground">Budsjett</p>
                <p className="text-2xl font-bold text-primary">
                  {formatBudget(job.budget_min, job.budget_max)}
                </p>
              </div>

              <Separator />

              {isOwnJob ? (
                <p className="text-sm text-muted-foreground text-center py-2">
                  Dette er ditt eget oppdrag
                </p>
              ) : existingBid ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Ditt anbud</p>
                    <BidStatusBadge status={existingBid.status as BidStatus} />
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
                    <p>
                      <span className="font-medium">Belop:</span>{" "}
                      {Number(existingBid.amount).toLocaleString("nb-NO")} kr
                    </p>
                    {existingBid.estimated_days && (
                      <p>
                        <span className="font-medium">Estimert:</span>{" "}
                        {existingBid.estimated_days} dager
                      </p>
                    )}
                    {existingBid.description && (
                      <p className="text-muted-foreground">
                        {existingBid.description}
                      </p>
                    )}
                  </div>
                  {existingConversation && (
                    <Button variant="outline" asChild className="w-full">
                      <Link href={`/meldinger/${existingConversation.id}`}>
                        Gaa til samtale
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <JobDetailBidSection
                    jobId={job.id}
                    jobTitle={job.title}
                  />
                  <AskQuestionButton jobId={job.id} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
