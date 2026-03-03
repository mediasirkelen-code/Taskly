"use client";

import { cn } from "@/lib/utils";
import { REGION_OPTIONS } from "@/lib/hooks/use-job-filters";

export function RegionFilterPills({
  activeRegion,
  onRegionChange,
}: {
  activeRegion: string;
  onRegionChange: (slug: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {REGION_OPTIONS.map((region) => {
        const isActive = activeRegion === region.slug;
        return (
          <button
            key={region.slug}
            onClick={() => onRegionChange(region.slug)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            )}
          >
            {region.label}
          </button>
        );
      })}
    </div>
  );
}
