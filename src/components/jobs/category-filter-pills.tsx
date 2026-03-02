"use client";

import { cn } from "@/lib/utils";

export type CategoryOption = { slug: string; name: string };

export function CategoryFilterPills({
  categories,
  activeCategory,
  onCategoryChange,
}: {
  categories: CategoryOption[];
  activeCategory: string;
  onCategoryChange: (slug: string) => void;
}) {
  const allCategories: CategoryOption[] = [
    { slug: "alle", name: "Alle" },
    ...categories,
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
      {allCategories.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => onCategoryChange(cat.slug)}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            activeCategory === cat.slug
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
