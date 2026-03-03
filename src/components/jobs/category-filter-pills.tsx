"use client";

import { cn } from "@/lib/utils";

export type CategoryOption = { slug: string; name: string };

export function CategoryFilterPills({
  categories,
  activeCategories,
  onToggleCategory,
  onClearAll,
}: {
  categories: CategoryOption[];
  activeCategories: string[];
  onToggleCategory: (slug: string) => void;
  onClearAll: () => void;
}) {
  const allSelected = activeCategories.length === 0;

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <button
        onClick={onClearAll}
        className={cn(
          "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
          allSelected
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
        )}
      >
        Alle
      </button>
      {categories.map((cat) => {
        const isActive = activeCategories.includes(cat.slug);
        return (
          <button
            key={cat.slug}
            onClick={() => onToggleCategory(cat.slug)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
