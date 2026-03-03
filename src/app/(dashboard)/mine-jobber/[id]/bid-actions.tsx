"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { acceptBid, rejectBid } from "@/lib/actions/bids";
import { Check, X, Loader2 } from "lucide-react";

export function BidActions({ bidId, status }: { bidId: string; status: string }) {
  const [loading, setLoading] = useState<string | null>(null);

  if (status !== "pending") return null;

  async function handleAccept() {
    setLoading("accept");
    const result = await acceptBid(bidId);
    if (result.error) alert(result.error);
    setLoading(null);
  }

  async function handleReject() {
    setLoading("reject");
    const result = await rejectBid(bidId);
    if (result.error) alert(result.error);
    setLoading(null);
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={handleAccept} disabled={loading !== null}>
        {loading === "accept" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
        Aksepter
      </Button>
      <Button size="sm" variant="outline" onClick={handleReject} disabled={loading !== null}>
        {loading === "reject" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <X className="mr-1 h-3.5 w-3.5" />}
        Avsl&aring;
      </Button>
    </div>
  );
}
