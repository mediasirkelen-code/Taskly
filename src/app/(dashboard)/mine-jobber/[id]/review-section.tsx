"use client";

import { useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/reviews/star-rating";
import { submitReview } from "@/lib/actions/reviews";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface ReviewSectionProps {
  jobId: string;
  businessName: string;
  existingReview?: {
    rating: number;
    comment: string | null;
    created_at: string;
  };
}

export function ReviewSection({
  jobId,
  businessName,
  existingReview,
}: ReviewSectionProps) {
  const [isPending, startTransition] = useTransition();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState<{
    rating: number;
    comment: string | null;
    created_at: string;
  } | null>(existingReview ?? null);

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Velg en vurdering fra 1 til 5 stjerner");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.set("rating", String(rating));
      if (comment.trim()) {
        formData.set("comment", comment.trim());
      }

      const result = await submitReview(jobId, formData);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Vurderingen er sendt!");
      setSubmitted({
        rating,
        comment: comment.trim() || null,
        created_at: new Date().toISOString(),
      });
    });
  };

  if (submitted) {
    return (
      <Card className="p-0">
        <CardContent className="p-5 space-y-3">
          <h3 className="text-lg font-semibold">Din vurdering</h3>
          <StarRating rating={submitted.rating} readonly size="md" />
          {submitted.comment && (
            <p className="text-muted-foreground whitespace-pre-wrap">
              {submitted.comment}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {new Date(submitted.created_at).toLocaleDateString("nb-NO", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="p-0 border-slate-200 bg-slate-50">
      <CardContent className="p-5 space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Gi en vurdering</h3>
          <p className="text-sm text-muted-foreground">
            Hvordan var opplevelsen med {businessName}?
          </p>
        </div>

        <StarRating rating={rating} onRatingChange={setRating} size="lg" />

        <Textarea
          placeholder="Legg igjen en kommentar (valgfritt)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={3}
        />

        <Button onClick={handleSubmit} disabled={isPending || rating === 0}>
          {isPending ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              Sender...
            </>
          ) : (
            "Send vurdering"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
