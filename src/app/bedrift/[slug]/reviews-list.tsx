"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Star, Loader2 } from "lucide-react";

interface ReviewProfile {
  full_name: string | null;
  avatar_url: string | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_id: string;
  profiles: ReviewProfile | ReviewProfile[] | null;
}

interface ReviewsListProps {
  initialReviews: Review[];
  businessId: string;
  totalReviews: number;
}

function getProfile(review: Review): ReviewProfile {
  if (!review.profiles) return { full_name: null, avatar_url: null };
  if (Array.isArray(review.profiles)) return review.profiles[0] ?? { full_name: null, avatar_url: null };
  return review.profiles;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("nb-NO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? "fill-amber-400 text-amber-400"
              : "fill-muted text-muted"
          }`}
        />
      ))}
    </div>
  );
}

export function ReviewsList({
  initialReviews,
  businessId,
  totalReviews,
}: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [loading, setLoading] = useState(false);
  const hasMore = reviews.length < totalReviews;

  async function loadMore() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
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
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .range(reviews.length, reviews.length + 9);

      if (data) {
        setReviews((prev) => [...prev, ...(data as unknown as Review[])]);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => {
        const profile = getProfile(review);
        const initials = profile.full_name
          ? profile.full_name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
          : "??";

        return (
          <Card key={review.id}>
            <CardContent className="flex gap-4">
              <Avatar className="h-10 w-10 shrink-0">
                {profile.avatar_url ? (
                  <AvatarImage
                    src={profile.avatar_url}
                    alt={profile.full_name ?? "Anmelder"}
                  />
                ) : null}
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm font-medium">
                    {profile.full_name ?? "Anonym bruker"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.created_at)}
                  </span>
                </div>

                <div className="mt-1">
                  <StarRating rating={review.rating} />
                </div>

                {review.comment && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Laster...
              </>
            ) : (
              "Last inn flere"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
