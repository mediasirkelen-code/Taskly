"use client";

import { useState } from "react";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type PartDetail = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  budgetMin: string;
  budgetMax: string;
};

interface PartDetailFormProps {
  parts: PartDetail[];
  onPartChange: (index: number, field: keyof PartDetail, value: string) => void;
}

export function PartDetailForm({ parts, onPartChange }: PartDetailFormProps) {
  const [expandedIndex, setExpandedIndex] = useState(0);

  return (
    <div className="space-y-3">
      {parts.map((part, index) => {
        const isExpanded = expandedIndex === index;
        const hasContent = part.description.length >= 10;

        return (
          <div
            key={part.categoryId}
            className={cn(
              "overflow-hidden rounded-[14px] border bg-white transition-all",
              isExpanded ? "border-navy-600/30 shadow-sm" : "border-edge"
            )}
          >
            {/* Header */}
            <button
              onClick={() => setExpandedIndex(isExpanded ? -1 : index)}
              className="flex w-full items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-page/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <CategoryIcon
                  slug={part.categorySlug}
                  name={part.categoryName}
                  size={36}
                  className="shrink-0"
                />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {part.categoryName}
                  </p>
                  {!isExpanded && hasContent && (
                    <p className="text-xs text-dim line-clamp-1 mt-0.5">
                      {part.description}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {hasContent && !isExpanded && (
                  <span className="text-xs text-navy-600 font-medium">Utfylt</span>
                )}
                <ChevronDown
                  className={cn(
                    "size-4 text-dim transition-transform duration-200",
                    isExpanded && "rotate-180"
                  )}
                />
              </div>
            </button>

            {/* Expanded content */}
            {isExpanded && (
              <div className="border-t border-edge px-4 py-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="space-y-2">
                  <Label htmlFor={`part-desc-${index}`}>
                    Beskrivelse <span className="text-coral-700">*</span>
                  </Label>
                  <Textarea
                    id={`part-desc-${index}`}
                    placeholder={`Beskriv hva som skal gjøres innen ${part.categoryName.toLowerCase()}...`}
                    value={part.description}
                    onChange={(e) => onPartChange(index, "description", e.target.value)}
                    maxLength={2000}
                    className="min-h-24"
                  />
                  <p className="text-xs text-dim">{part.description.length}/2000</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor={`part-min-${index}`}>Budsjett fra (kr)</Label>
                    <Input
                      id={`part-min-${index}`}
                      type="number"
                      placeholder="F.eks. 5000"
                      value={part.budgetMin}
                      onChange={(e) => onPartChange(index, "budgetMin", e.target.value)}
                      min={0}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`part-max-${index}`}>Budsjett til (kr)</Label>
                    <Input
                      id={`part-max-${index}`}
                      type="number"
                      placeholder="F.eks. 15000"
                      value={part.budgetMax}
                      onChange={(e) => onPartChange(index, "budgetMax", e.target.value)}
                      min={0}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
