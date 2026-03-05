"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Lock } from "lucide-react";

type PartBidData = {
  partId: string;
  partCategoryName: string;
  partStatus: string;
  canBid: boolean;
  bids: Array<{
    id: string;
    amount: number;
    description: string | null;
    estimated_days: number | null;
    status: string;
    business_name: string;
  }>;
};

interface PartBidSectionProps {
  parts: PartBidData[];
}

const statusLabel: Record<string, string> = {
  open: "Åpen",
  in_progress: "I gang",
  completed: "Fullført",
  cancelled: "Kansellert",
};

export function PartBidSection({ parts }: PartBidSectionProps) {
  return (
    <div className="space-y-4">
      {parts.map((part) => (
        <div key={part.partId}>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {part.partCategoryName}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {statusLabel[part.partStatus] ?? part.partStatus}
            </Badge>
            <span className="text-xs text-dim">
              {part.bids.length} anbud
            </span>
          </div>
          {!part.canBid && (
            <p className="mb-2 flex items-center gap-1 text-xs text-muted-navy">
              <Lock className="size-3" />
              Ikke innenfor ditt fagområde
            </p>
          )}
          {part.bids.length > 0 ? (
            <div className="space-y-2">
              {part.bids.map((bid) => (
                <Card key={bid.id} className="p-0">
                  <CardContent className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {bid.business_name}
                      </p>
                      {bid.description && (
                        <p className="text-xs text-dim line-clamp-1 mt-0.5">
                          {bid.description}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-bold text-navy-600 shrink-0">
                      {Number(bid.amount).toLocaleString("nb-NO")} kr
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-xs text-dim">Ingen anbud på denne deljobben ennå.</p>
          )}
        </div>
      ))}
    </div>
  );
}
