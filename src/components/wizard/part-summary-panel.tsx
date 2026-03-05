"use client";

import { CategoryIcon } from "@/components/ui/category-icon";
import { X } from "lucide-react";

export type PartSummary = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  budgetMin: string;
  budgetMax: string;
};

interface PartSummaryPanelProps {
  parts: PartSummary[];
  onRemovePart?: (categoryId: string) => void;
}

export function PartSummaryPanel({ parts, onRemovePart }: PartSummaryPanelProps) {
  if (parts.length === 0) return null;

  const totalMin = parts.reduce((sum, p) => {
    const v = parseFloat(p.budgetMin);
    return isNaN(v) ? sum : sum + v;
  }, 0);

  const totalMax = parts.reduce((sum, p) => {
    const v = parseFloat(p.budgetMax);
    return isNaN(v) ? sum : sum + v;
  }, 0);

  const fmt = (n: number) =>
    n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });

  const hasBudget = totalMin > 0 || totalMax > 0;

  return (
    <div className="sticky top-24 rounded-[14px] border border-edge bg-white overflow-hidden">
      <div className="flex h-1">
        <div className="flex-[3] bg-navy-600" />
        <div className="flex-1 bg-coral-500" />
      </div>
      <div className="p-4">
        <h3 className="text-sm font-semibold text-ink mb-3">
          Oppsummering ({parts.length} deler)
        </h3>

        <div className="space-y-2.5">
          {parts.map((part) => (
            <div
              key={part.categoryId}
              className="flex items-start gap-2 rounded-lg bg-page p-2.5"
            >
              <CategoryIcon
                slug={part.categorySlug}
                name={part.categoryName}
                size={32}
                className="shrink-0 mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink truncate">
                  {part.categoryName}
                </p>
                {part.description && (
                  <p className="text-xs text-dim line-clamp-1 mt-0.5">
                    {part.description}
                  </p>
                )}
                {(part.budgetMin || part.budgetMax) && (
                  <p className="text-xs font-medium text-navy-600 mt-0.5">
                    {part.budgetMin && part.budgetMax
                      ? `${fmt(parseFloat(part.budgetMin))}–${fmt(parseFloat(part.budgetMax))} kr`
                      : part.budgetMin
                        ? `Fra ${fmt(parseFloat(part.budgetMin))} kr`
                        : `Opp til ${fmt(parseFloat(part.budgetMax))} kr`}
                  </p>
                )}
              </div>
              {onRemovePart && (
                <button
                  onClick={() => onRemovePart(part.categoryId)}
                  className="shrink-0 text-dim hover:text-ink cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {hasBudget && (
          <div className="mt-3 pt-3 border-t border-edge">
            <div className="flex items-center justify-between text-sm">
              <span className="text-dim">Totalbudsjett</span>
              <span className="font-bold text-navy-600">
                {totalMin > 0 && totalMax > 0
                  ? `${fmt(totalMin)}–${fmt(totalMax)} kr`
                  : totalMin > 0
                    ? `Fra ${fmt(totalMin)} kr`
                    : `Opp til ${fmt(totalMax)} kr`}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
