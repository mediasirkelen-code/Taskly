import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { VerificationBadge } from "@/components/ui/verification-badge";
import {
  Star,
  MessageSquare,
  Briefcase,
  Clock,
  MapPin,
  CircleDot,
} from "lucide-react";
import type { VerificationStatus } from "@/types/database";
import { ContactButton } from "./contact-button";
import { ReviewsList } from "./reviews-list";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  if (!supabase) return { title: "Bedrift | Taskly" };

  const { data: business } = await supabase
    .from("businesses")
    .select("company_name, city")
    .eq("slug", slug)
    .single();

  if (!business) {
    return { title: "Bedrift ikke funnet | Taskly" };
  }

  const title = business.city
    ? `${business.company_name} - ${business.city} | Taskly`
    : `${business.company_name} | Taskly`;

  return {
    title,
    description: `Se profilen til ${business.company_name}${business.city ? ` i ${business.city}` : ""} på Taskly. Les anmeldelser, se tjenester og ta kontakt.`,
  };
}

const availabilityConfig = {
  available: { label: "Tilgjengelig", className: "text-emerald-600" },
  busy: { label: "Opptatt", className: "text-amber-600" },
  unavailable: { label: "Utilgjengelig", className: "text-red-600" },
} as const;

export default async function BusinessProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  if (!supabase) notFound();

  // 1. Query business by slug with profile join for avatar
  const { data: business } = await supabase!
    .from("businesses")
    .select(
      `
      id,
      profile_id,
      company_name,
      slug,
      description,
      city,
      postal_code,
      is_verified,
      verification_status,
      avg_rating,
      total_reviews,
      availability,
      profiles!businesses_profile_id_fkey (
        avatar_url,
        full_name
      )
    `
    )
    .eq("slug", slug)
    .single();

  if (!business) notFound();

  // 2. Query business categories
  const { data: businessCategories } = await supabase!
    .from("business_categories")
    .select("categories ( name, slug )")
    .eq("business_id", business.id);

  const categories =
    businessCategories
      ?.map((bc) => (bc.categories as unknown as { name: string; slug: string }))
      .filter(Boolean) ?? [];

  // 3. Call get_business_stats RPC
  let jobsCompleted = 0;
  let avgResponseHours = 0;

  const { data: stats } = await supabase!.rpc("get_business_stats", {
    p_business_id: business.id,
  });

  if (stats && Array.isArray(stats) && stats.length > 0) {
    jobsCompleted = stats[0].jobs_completed ?? 0;
    avgResponseHours = stats[0].avg_response_hours ?? 0;
  }

  // 4. Query first 10 reviews with reviewer profile
  const { data: reviews } = await supabase!
    .from("reviews")
    .select(
      `
      id,
      rating,
      comment,
      created_at,
      reviewer_id,
      profiles!reviews_reviewer_id_fkey (
        full_name,
        avatar_url
      )
    `
    )
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .range(0, 9);

  const profile = business.profiles as unknown as {
    avatar_url: string | null;
    full_name: string | null;
  } | null;

  const initials = business.company_name
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const availabilityInfo =
    availabilityConfig[
      business.availability as keyof typeof availabilityConfig
    ] ?? availabilityConfig.unavailable;

  function formatResponseTime(hours: number): string {
    if (hours < 1) return "Under 1 time";
    if (hours < 24) return `${Math.round(hours)} timer`;
    const days = Math.round(hours / 24);
    return `${days} ${days === 1 ? "dag" : "dager"}`;
  }

  return (
    <main className="min-h-screen bg-secondary">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header Card */}
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <Avatar className="h-20 w-20 shrink-0">
              {profile?.avatar_url ? (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={business.company_name}
                />
              ) : null}
              <AvatarFallback className="text-xl font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center">
                <h1 className="text-2xl font-bold tracking-tight">
                  {business.company_name}
                </h1>
                {business.verification_status !== "none" && (
                  <VerificationBadge
                    status={business.verification_status as VerificationStatus}
                    size="sm"
                  />
                )}
              </div>

              <div className="mt-2 flex flex-col items-center gap-3 text-sm text-muted-foreground sm:flex-row">
                {business.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {business.city}
                    {business.postal_code ? `, ${business.postal_code}` : ""}
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1 font-medium ${availabilityInfo.className}`}
                >
                  <CircleDot className="h-4 w-4" />
                  {availabilityInfo.label}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Row */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card>
            <CardContent className="flex flex-col items-center py-4 text-center">
              <Star className="mb-1 h-5 w-5 text-amber-500" />
              <span className="text-2xl font-bold">
                {business.avg_rating > 0
                  ? business.avg_rating.toFixed(1)
                  : "-"}
              </span>
              <span className="text-xs text-muted-foreground">Vurdering</span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center py-4 text-center">
              <MessageSquare className="mb-1 h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">
                {business.total_reviews}
              </span>
              <span className="text-xs text-muted-foreground">Anmeldelser</span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center py-4 text-center">
              <Briefcase className="mb-1 h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{jobsCompleted}</span>
              <span className="text-xs text-muted-foreground">
                Jobber fullfort
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center py-4 text-center">
              <Clock className="mb-1 h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">
                {avgResponseHours > 0
                  ? formatResponseTime(avgResponseHours)
                  : "-"}
              </span>
              <span className="text-xs text-muted-foreground">Responstid</span>
            </CardContent>
          </Card>
        </div>

        {/* About Section */}
        {(business.description || categories.length > 0) && (
          <Card className="mb-6">
            <CardContent>
              <h2 className="mb-3 text-lg font-semibold">Om bedriften</h2>

              {business.description && (
                <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {business.description}
                </p>
              )}

              {categories.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    Tjenester
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Badge key={cat.slug} variant="secondary">
                        {cat.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Contact CTA */}
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
            <h2 className="text-lg font-semibold">
              Interessert i denne bedriften?
            </h2>
            <p className="text-sm text-muted-foreground">
              Ta kontakt for a diskutere ditt prosjekt eller fa et tilbud.
            </p>
            <ContactButton businessSlug={business.slug!} />
          </CardContent>
        </Card>

        {/* Reviews List */}
        <section>
          <h2 className="mb-4 text-lg font-semibold">Anmeldelser</h2>
          {business.total_reviews > 0 ? (
            <ReviewsList
              initialReviews={reviews ?? []}
              businessId={business.id}
              totalReviews={business.total_reviews}
            />
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Ingen anmeldelser enna.
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </main>
  );
}
