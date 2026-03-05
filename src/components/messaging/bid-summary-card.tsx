"use client";

import { formatNOK } from "@/lib/utils";
import { Layers } from "lucide-react";

type BidSummaryData = {
  totalAmount: number;
  bidCount: number;
  bids: { partName: string; amount: number }[];
};

export function BidSummaryCard({ data }: { data: BidSummaryData }) {
  return (
    <div className="my-1 max-w-sm rounded-[14px] border border-navy-200 bg-navy-50 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-navy-600">
        <Layers className="size-3.5" />
        Anbud sendt — {data.bidCount} deljobber
      </div>
      <p className="mt-2 text-xl font-bold text-navy-600">
        {formatNOK(data.totalAmount)}
      </p>
      <div className="mt-3 space-y-1">
        {data.bids.map((bid, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-dim">{bid.partName}</span>
            <span className="font-medium">{formatNOK(bid.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
