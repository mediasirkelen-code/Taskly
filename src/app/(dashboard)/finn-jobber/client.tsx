"use client";

import { useJobFilters } from "@/lib/hooks/use-job-filters";
import { JobGrid } from "@/components/jobs/job-grid";
import { CategoryFilterPills, type CategoryOption } from "@/components/jobs/category-filter-pills";
import { JobFiltersSidebar } from "@/components/jobs/job-filters-sidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";

export function FinnJobberClient({
  jobs,
  featured,
  regularJobs,
  showFeatured,
  totalPages,
  currentPage,
  totalCount,
  activeCategory,
  categories,
  search,
  sort,
  city,
  budgetMin,
  budgetMax,
}: {
  jobs: JobCardData[];
  featured: JobCardData[];
  regularJobs: JobCardData[];
  showFeatured: boolean;
  totalPages: number;
  currentPage: number;
  totalCount: number;
  activeCategory: string;
  categories: CategoryOption[];
  search: string;
  sort: string;
  city: string;
  budgetMin: number | null;
  budgetMax: number | null;
}) {
  const [, setFilters] = useJobFilters();

  const handleCategoryChange = (slug: string) => {
    setFilters({ kategori: slug, side: 1 });
  };

  const handleSearchChange = (v: string) => {
    setFilters({ sok: v || null, side: 1 });
  };

  const handleSortChange = (v: string) => {
    setFilters({ sorter: v as "newest" | "budget_desc" | "budget_asc" | "deadline", side: 1 });
  };

  const handleCityChange = (v: string) => {
    setFilters({ by: v || null, side: 1 });
  };

  const handleBudgetMinChange = (v: number | null) => {
    setFilters({ budsjettMin: v, side: 1 });
  };

  const handleBudgetMaxChange = (v: number | null) => {
    setFilters({ budsjettMaks: v, side: 1 });
  };

  const handleReset = () => {
    setFilters({
      sok: null,
      kategori: "alle",
      by: null,
      budsjettMin: null,
      budsjettMaks: null,
      sorter: "newest",
      side: 1,
    });
  };

  const handlePageChange = (page: number) => {
    setFilters({ side: page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filterSidebar = (
    <JobFiltersSidebar
      search={search}
      sort={sort}
      city={city}
      budgetMin={budgetMin}
      budgetMax={budgetMax}
      onSearchChange={handleSearchChange}
      onSortChange={handleSortChange}
      onCityChange={handleCityChange}
      onBudgetMinChange={handleBudgetMinChange}
      onBudgetMaxChange={handleBudgetMaxChange}
      onReset={handleReset}
    />
  );

  return (
    <div className="space-y-6">
      {/* Category pills */}
      <CategoryFilterPills
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
      />

      <div className="flex gap-6">
        {/* Desktop filter sidebar */}
        <div className="hidden lg:block w-64 shrink-0">{filterSidebar}</div>

        {/* Mobile filter trigger */}
        <div className="lg:hidden fixed bottom-4 right-4 z-40">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="lg" className="rounded-full shadow-lg">
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                Filtre
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-6">
              <h2 className="mb-4 text-lg font-semibold">Filtre</h2>
              {filterSidebar}
            </SheetContent>
          </Sheet>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-8">
          {/* Featured section */}
          {showFeatured && featured.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Høyeste budsjett
              </h2>
              <JobGrid jobs={featured} variant="featured" />
            </section>
          )}

          {/* All jobs */}
          <section>
            <h2 className="mb-3 text-lg font-semibold">Alle oppdrag</h2>
            {regularJobs.length > 0 ? (
              <JobGrid jobs={regularJobs} />
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed p-12 text-center">
                <p className="text-muted-foreground">
                  Ingen oppdrag funnet med valgte filtre.
                </p>
                <Button variant="ghost" onClick={handleReset} className="mt-3">
                  Nullstill filtre
                </Button>
              </div>
            ) : null}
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
      </div>
    </div>
  );
}
