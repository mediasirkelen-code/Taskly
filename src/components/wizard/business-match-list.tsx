"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PartMatchResult } from "@/lib/actions/job-parts";

interface BusinessMatchListProps {
  partCategoryName: string;
  matches: PartMatchResult[];
  selectedIds: Set<string>;
  onToggle: (businessId: string) => void;
}

export function BusinessMatchList({
  partCategoryName,
  matches,
  selectedIds,
  onToggle,
}: BusinessMatchListProps) {
  if (matches.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-edge p-4 text-center">
        <p className="text-sm text-dim">
          Ingen matchende bedrifter funnet for {partCategoryName}.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-dim font-medium">
        {partCategoryName} — {matches.length} treff
      </p>
      {matches.map((biz) => {
        const isSelected = selectedIds.has(biz.business_id);
        return (
          <button
            key={biz.business_id}
            onClick={() => onToggle(biz.business_id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-[14px] border-2 p-3 text-left transition-all cursor-pointer",
              isSelected
                ? "border-coral-600 bg-coral-50/50 shadow-sm"
                : "border-transparent bg-white hover:border-edge hover:shadow-sm"
            )}
          >
            {/* Checkbox indicator */}
            <div
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
                isSelected
                  ? "border-coral-600 bg-coral-600"
                  : "border-edge"
              )}
            >
              {isSelected && (
                <svg className="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>

            {/* Business info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-ink truncate">
                  {biz.company_name}
                </p>
                {biz.verification_status === "verified" && (
                  <ShieldCheck className="size-3.5 text-navy-600 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                {biz.avg_rating > 0 && (
                  <span className="flex items-center gap-0.5 text-xs text-dim">
                    <Star className="size-3 fill-coral-500 text-coral-500" />
                    {biz.avg_rating.toFixed(1)}
                    {biz.total_reviews > 0 && (
                      <span className="text-dim">({biz.total_reviews})</span>
                    )}
                  </span>
                )}
                {biz.city && (
                  <span className="flex items-center gap-0.5 text-xs text-dim">
                    <MapPin className="size-3" />
                    {biz.city}
                  </span>
                )}
              </div>
            </div>

            {/* Match score */}
            <Badge className="bg-navy-100 text-navy-800 border-navy-200 text-xs shrink-0">
              {Math.round(biz.total_score * 100)}%
            </Badge>
          </button>
        );
      })}
    </div>
  );
}
