"use client";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BUDGET_OPTIONS } from "@/lib/hooks/use-job-filters";

export function CompactFilterBar({
  sort,
  activeBudget,
  onSortChange,
  onBudgetChange,
}: {
  sort: string;
  activeBudget: string;
  onSortChange: (v: string) => void;
  onBudgetChange: (slug: string) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <Select value={sort} onValueChange={onSortChange}>
        <SelectTrigger className="w-[180px] shrink-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Nyeste først</SelectItem>
          <SelectItem value="budget_desc">Høyeste budsjett</SelectItem>
          <SelectItem value="budget_asc">Laveste budsjett</SelectItem>
          <SelectItem value="deadline">Frist</SelectItem>
        </SelectContent>
      </Select>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {BUDGET_OPTIONS.map((opt) => {
          const isActive = activeBudget === opt.slug;
          return (
            <button
              key={opt.slug}
              onClick={() => onBudgetChange(opt.slug)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
