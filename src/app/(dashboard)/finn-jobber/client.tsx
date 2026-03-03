"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  useJobFilters,
  getBudgetRange,
  matchesRegion,
} from "@/lib/hooks/use-job-filters";
import { JobGrid } from "@/components/jobs/job-grid";
import {
  CategoryFilterPills,
  type CategoryOption,
} from "@/components/jobs/category-filter-pills";
import { RegionFilterPills } from "@/components/jobs/region-filter-pills";
import { CompactFilterBar } from "@/components/jobs/compact-filter-bar";
import { Button } from "@/components/ui/button";
import { Bookmark, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";

const ITEMS_PER_PAGE = 12;

export function FinnJobberClient({
  allJobs,
  categories,
}: {
  allJobs: JobCardData[];
  categories: CategoryOption[];
}) {
  const [filters, setFilters] = useJobFilters();
  const { kategori, region, budsjett, sorter, side } = filters;

  const activeCategories =
    kategori === "alle" ? [] : kategori.split(",").filter(Boolean);

  // Client-side filter + sort chain
  const filteredJobs = useMemo(() => {
    let result = allJobs;

    // Category filter
    if (activeCategories.length > 0) {
      result = result.filter((j) =>
        activeCategories.includes(j.category_slug)
      );
    }

    // Region filter
    if (region !== "alle") {
      result = result.filter((j) => matchesRegion(j.city, region));
    }

    // Budget filter
    if (budsjett !== "alle") {
      const range = getBudgetRange(budsjett);
      result = result.filter((j) => {
        const jobMin = j.budget_min ?? 0;
        const jobMax = j.budget_max ?? Infinity;
        if (range.min !== null && jobMax < range.min) return false;
        if (range.max !== null && jobMin > range.max) return false;
        return true;
      });
    }

    // Sort
    if (sorter !== "newest") {
      result = [...result].sort((a, b) => {
        switch (sorter) {
          case "budget_desc":
            return (b.budget_max ?? 0) - (a.budget_max ?? 0);
          case "budget_asc":
            return (a.budget_min ?? 0) - (b.budget_min ?? 0);
          case "deadline":
            return (
              new Date(a.deadline ?? "9999-12-31").getTime() -
              new Date(b.deadline ?? "9999-12-31").getTime()
            );
          default:
            return 0;
        }
      });
    }

    return result;
  }, [allJobs, activeCategories, region, budsjett, sorter]);

  const hasFilters =
    activeCategories.length > 0 || region !== "alle" || budsjett !== "alle";
  const showFeatured = !hasFilters && sorter === "newest" && side === 1;

  // Featured = top 3 by budget on first page with no filters
  const featured = useMemo(() => {
    if (!showFeatured) return [];
    return [...filteredJobs]
      .sort((a, b) => (b.budget_max ?? 0) - (a.budget_max ?? 0))
      .slice(0, 3);
  }, [filteredJobs, showFeatured]);

  const featuredIds = useMemo(
    () => new Set(featured.map((j) => j.id)),
    [featured]
  );

  // Paginate
  const totalPages = Math.ceil(filteredJobs.length / ITEMS_PER_PAGE);
  const currentPage = Math.min(side, Math.max(totalPages, 1));
  const paginatedJobs = useMemo(() => {
    const baseJobs = showFeatured
      ? filteredJobs.filter((j) => !featuredIds.has(j.id))
      : filteredJobs;
    const from = (currentPage - 1) * ITEMS_PER_PAGE;
    return baseJobs.slice(from, from + ITEMS_PER_PAGE);
  }, [filteredJobs, featuredIds, showFeatured, currentPage]);

  // Handlers
  const handleToggleCategory = (slug: string) => {
    const next = activeCategories.includes(slug)
      ? activeCategories.filter((s) => s !== slug)
      : [...activeCategories, slug];
    setFilters({
      kategori: next.length > 0 ? next.join(",") : "alle",
      side: 1,
    });
  };

  const handleClearCategories = () => {
    setFilters({ kategori: "alle", side: 1 });
  };

  const handleRegionChange = (slug: string) => {
    setFilters({ region: slug === "alle" ? null : slug, side: 1 });
  };

  const handleBudgetChange = (slug: string) => {
    setFilters({ budsjett: slug === "alle" ? null : slug, side: 1 });
  };

  const handleSortChange = (v: string) => {
    setFilters({
      sorter: v as "newest" | "budget_desc" | "budget_asc" | "deadline",
      side: 1,
    });
  };

  const handleReset = () => {
    setFilters({
      kategori: "alle",
      region: null,
      budsjett: null,
      sorter: "newest",
      side: 1,
    });
  };

  const handlePageChange = (page: number) => {
    setFilters({ side: page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Finn jobber</h1>
          <p className="text-sm text-muted-foreground">
            {filteredJobs.length} oppdrag funnet
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/finn-jobber/lagrede">
            <Bookmark className="mr-2 h-4 w-4" />
            Lagrede
          </Link>
        </Button>
      </div>

      {/* Row 1: Category tabs */}
      <CategoryFilterPills
        categories={categories}
        activeCategories={activeCategories}
        onToggleCategory={handleToggleCategory}
        onClearAll={handleClearCategories}
      />

      {/* Row 2: Region pills */}
      <RegionFilterPills
        activeRegion={region}
        onRegionChange={handleRegionChange}
      />

      {/* Row 3: Sort + Budget chips */}
      <CompactFilterBar
        sort={sorter}
        activeBudget={budsjett}
        onSortChange={handleSortChange}
        onBudgetChange={handleBudgetChange}
      />

      {/* Reset button */}
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={handleReset}>
          <X className="mr-1.5 h-4 w-4" />
          Nullstill filtre
        </Button>
      )}

      {/* Featured section */}
      {showFeatured && featured.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Høyeste budsjett</h2>
          <JobGrid jobs={featured} variant="featured" />
        </section>
      )}

      {/* All jobs */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Alle oppdrag</h2>
        {paginatedJobs.length > 0 ? (
          <JobGrid jobs={paginatedJobs} />
        ) : (
          <div className="rounded-2xl border border-dashed p-12 text-center">
            <p className="text-muted-foreground">
              Ingen oppdrag funnet med valgte filtre.
            </p>
            <Button variant="ghost" onClick={handleReset} className="mt-3">
              Nullstill filtre
            </Button>
          </div>
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Forrige
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
              let page: number;
              if (totalPages <= 7) {
                page = i + 1;
              } else if (currentPage <= 4) {
                page = i + 1;
              } else if (currentPage >= totalPages - 3) {
                page = totalPages - 6 + i;
              } else {
                page = currentPage - 3 + i;
              }

              return (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handlePageChange(page)}
                  className="min-w-[36px]"
                >
                  {page}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Neste
            <ChevronRight className="h-4 w-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}
