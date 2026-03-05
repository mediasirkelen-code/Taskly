"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn, formatNOK } from "@/lib/utils";
import { acceptBid, rejectBid } from "@/lib/actions/bids";
import { Calendar, Loader2 } from "lucide-react";

type BidCardProps = {
  bidId: string;
  amount: number;
  estimatedDays: number | null;
  description: string | null;
  status: string;
  isOwn: boolean;
  conversationId: string;
  partCategoryName?: string;
};

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Venter", className: "bg-coral-100 text-coral-700" },
  accepted: { label: "Akseptert", className: "bg-navy-100 text-navy-800" },
  rejected: { label: "Avslått", className: "bg-coral-100 text-coral-700" },
  withdrawn: { label: "Trukket", className: "bg-navy-100 text-dim" },
};

export function BidCard({
  bidId,
  amount,
  estimatedDays,
  description,
  status,
  isOwn,
  partCategoryName,
}: BidCardProps) {
  const [isPending, startTransition] = useTransition();
  const config = statusConfig[status] ?? statusConfig.pending;

  function handleAccept() {
    startTransition(async () => {
      await acceptBid(bidId);
    });
  }

  function handleReject() {
    startTransition(async () => {
      await rejectBid(bidId);
    });
  }

  return (
    <div className="my-1 max-w-sm rounded-[14px] border bg-page p-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-dim">
          {partCategoryName ? `Anbud — ${partCategoryName}` : "Anbud"}
        </p>
        <span
          className={cn(
            "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold",
            config.className
          )}
        >
          {config.label}
        </span>
      </div>

      {/* Amount */}
      <p className="mt-2 text-xl font-bold">{formatNOK(amount)}</p>

      {/* Estimated days */}
      {estimatedDays && (
        <div className="mt-1 flex items-center gap-1.5 text-sm text-dim">
          <Calendar className="h-3.5 w-3.5" />
          <span>Estimert {estimatedDays} dager</span>
        </div>
      )}

      {/* Description */}
      {description && (
        <p className="mt-2 text-sm text-dim line-clamp-3">
          {description}
        </p>
      )}

      {/* Action buttons — only for consumer viewing a pending bid */}
      {!isOwn && status === "pending" && (
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={handleAccept}
            disabled={isPending}
            className="flex-1"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Aksepter"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReject}
            disabled={isPending}
            className="flex-1"
          >
            Avslå
          </Button>
        </div>
      )}
    </div>
  );
}
