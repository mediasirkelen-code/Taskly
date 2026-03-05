"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BidWizardDialog } from "@/components/jobs/bid-wizard-dialog";
import { startConversation } from "@/lib/actions/messages";
import { toast } from "sonner";
import { Send, MessageSquare, ExternalLink, Loader2 } from "lucide-react";

interface BidCtaSectionProps {
  job: {
    id: string;
    title: string;
    budget_min: number | null;
    budget_max: number | null;
    is_multi_part: boolean;
  };
  matchingParts: Array<{
    id: string;
    category_id: string;
    categoryName: string;
    categorySlug: string;
    description: string;
    budget_min: number | null;
    budget_max: number | null;
  }>;
  canBid: boolean;
  hasAnyBid: boolean;
  isOwnJob: boolean;
  existingConversationId: string | null;
}

export function BidCtaSection({
  job,
  matchingParts,
  canBid,
  hasAnyBid,
  isOwnJob,
  existingConversationId,
}: BidCtaSectionProps) {
  const router = useRouter();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleStartConversation() {
    startTransition(async () => {
      const result = await startConversation(job.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.conversationId) {
        router.push(`/meldinger/${result.conversationId}`);
      }
    });
  }

  // Own job - no actions
  if (isOwnJob) {
    return (
      <p className="text-sm text-dim text-center py-2">
        Dette er ditt eget oppdrag
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {/* Bid CTA */}
      {canBid && (
        <Button
          variant="cta"
          className="w-full"
          onClick={() => setWizardOpen(true)}
        >
          <Send className="mr-2 h-4 w-4" />
          {hasAnyBid ? "By på flere deler" : "Send anbud"}
        </Button>
      )}

      {/* View existing bid in chat */}
      {hasAnyBid && !canBid && existingConversationId && (
        <Button asChild variant="outline" className="w-full">
          <Link href={`/meldinger/${existingConversationId}`}>
            <ExternalLink className="mr-2 h-4 w-4" />
            Se anbud i chat
          </Link>
        </Button>
      )}

      {/* Send message */}
      {existingConversationId ? (
        <Button asChild variant="outline" className="w-full">
          <Link href={`/meldinger/${existingConversationId}`}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Send melding
          </Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          className="w-full"
          onClick={handleStartConversation}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <MessageSquare className="mr-2 h-4 w-4" />
          )}
          {isPending ? "Oppretter samtale..." : "Send melding"}
        </Button>
      )}

      {/* Helper text */}
      <p className="text-xs text-dim text-center">
        {canBid
          ? "Send et anbud for å vise din interesse"
          : hasAnyBid
            ? "Du har allerede gitt anbud på dette oppdraget"
            : "Send melding for å snakke om oppdraget"}
      </p>

      {/* Bid wizard dialog */}
      {canBid && (
        <BidWizardDialog
          job={job}
          matchingParts={matchingParts}
          open={wizardOpen}
          onOpenChange={setWizardOpen}
        />
      )}
    </div>
  );
}
