"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import {
  BUDGET_OPTIONS,
  FYLKER,
  matchesRegion,
} from "@/lib/hooks/use-job-filters";
import {
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Search,
  MapPin,
  Tag,
  ArrowUpDown,
} from "lucide-react";
import type { CategoryOption } from "@/components/jobs/category-filter-pills";
import { categoryGroups } from "@/data/categories";

/* ─── Category Popover (grouped, searchable, multi-select) ─── */

function CategoryPopover({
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
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  // Build grouped structure from categoryGroups, filtered to only DB-known slugs
  const dbSlugs = useMemo(() => new Set(categories.map((c) => c.slug)), [categories]);

  const groups = useMemo(
    () =>
      categoryGroups
        .map((g) => ({
          title: g.title,
          items: g.items.filter((item) => dbSlugs.has(item.slug)),
        }))
        .filter((g) => g.items.length > 0),
    [dbSlugs]
  );

  // Flat search results (across all groups)
  const searchResults = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, search]);

  const label =
    activeCategories.length === 0
      ? "Kategori"
      : activeCategories.length === 1
        ? categories.find((c) => c.slug === activeCategories[0])?.name ??
          "1 kategori"
        : `${activeCategories.length} kategorier`;

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setSearch(""); setExpanded(null); } }}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-10 gap-2 px-3.5 font-normal",
            activeCategories.length > 0 &&
              "border-primary/50 bg-primary/5 text-primary"
          )}
        >
          <Tag className="h-4 w-4 shrink-0" />
          <span className="truncate max-w-[120px] sm:max-w-none">{label}</span>
          {activeCategories.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
              {activeCategories.length}
            </span>
          )}
          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        {/* Search */}
        <div className="border-b p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Søk kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 pl-9 text-sm"
            />
          </div>
        </div>

        {/* List */}
        <div className="max-h-96 overflow-y-auto p-1.5">
          {/* "Alle kategorier" reset — only when not searching */}
          {!searchResults && (
            <button
              onClick={onClearAll}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent touch-manipulation",
                activeCategories.length === 0 && "font-medium text-primary"
              )}
            >
              <FilterCheckbox checked={activeCategories.length === 0} />
              Alle kategorier
            </button>
          )}

          {/* Search mode: flat results */}
          {searchResults && (
            <>
              {searchResults.map((cat) => {
                const isActive = activeCategories.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    onClick={() => onToggleCategory(cat.slug)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent touch-manipulation",
                      isActive && "font-medium text-primary"
                    )}
                  >
                    <FilterCheckbox checked={isActive} />
                    {cat.name}
                  </button>
                );
              })}
              {searchResults.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Ingen treff for &ldquo;{search}&rdquo;
                </p>
              )}
            </>
          )}

          {/* Browse mode: grouped + collapsible */}
          {!searchResults && (
            <>
              <div className="mx-3 my-1.5 h-px bg-border" />

              {groups.map((group) => {
                const isExpanded = expanded === group.title;
                const selectedInGroup = group.items.filter((item) =>
                  activeCategories.includes(item.slug)
                ).length;

                return (
                  <div key={group.title}>
                    <button
                      onClick={() =>
                        setExpanded(isExpanded ? null : group.title)
                      }
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent touch-manipulation",
                        selectedInGroup > 0 && "text-primary"
                      )}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="flex-1 text-left">{group.title}</span>
                      {selectedInGroup > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/15 px-1.5 text-[11px] font-semibold text-primary">
                          {selectedInGroup}
                        </span>
                      )}
                      <span className="text-[11px] text-muted-foreground">
                        {group.items.length}
                      </span>
                    </button>

                    {/* Expanded category items */}
                    {isExpanded && (
                      <div className="ml-5 border-l-2 border-border/60 pl-3 mb-1">
                        {group.items.map((item) => {
                          const isActive = activeCategories.includes(item.slug);
                          return (
                            <button
                              key={item.slug}
                              onClick={() => onToggleCategory(item.slug)}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent touch-manipulation",
                                isActive && "font-medium text-primary"
                              )}
                            >
                              <FilterCheckbox checked={isActive} />
                              {item.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        {activeCategories.length > 0 && (
          <div className="border-t px-3 py-2.5 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {activeCategories.length} valgt
            </span>
            <button
              onClick={onClearAll}
              className="text-xs font-medium text-primary hover:text-primary/80 transition-colors touch-manipulation"
            >
              Nullstill
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ─── Region Popover (hierarchical fylke → kommuner, with job counts) ─── */

function RegionPopover({
  activeRegion,
  onRegionChange,
  jobs,
}: {
  activeRegion: string;
  onRegionChange: (slug: string) => void;
  jobs: { city: string | null }[];
}) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Compute job counts per fylke and per kommune
  const { fylkeCounts, kommuneCounts, totalJobs } = useMemo(() => {
    const fCounts: Record<string, number> = {};
    const kCounts: Record<string, number> = {};
    for (const fylke of FYLKER) {
      fCounts[fylke.slug] = 0;
      for (const kommune of fylke.kommuner) {
        const kSlug = kommune.toLowerCase().replace(/\s+/g, "-");
        kCounts[kSlug] = 0;
      }
    }
    for (const job of jobs) {
      for (const fylke of FYLKER) {
        if (matchesRegion(job.city, fylke.slug)) {
          fCounts[fylke.slug]++;
        }
        for (const kommune of fylke.kommuner) {
          const kSlug = kommune.toLowerCase().replace(/\s+/g, "-");
          if (matchesRegion(job.city, kSlug)) {
            kCounts[kSlug]++;
          }
        }
      }
    }
    return { fylkeCounts: fCounts, kommuneCounts: kCounts, totalJobs: jobs.length };
  }, [jobs]);

  const currentFylke = FYLKER.find((f) => f.slug === activeRegion);
  const currentKommune = !currentFylke
    ? FYLKER.flatMap((f) =>
        f.kommuner.map((k) => ({
          fylke: f,
          kommune: k,
          slug: k.toLowerCase().replace(/\s+/g, "-"),
        }))
      ).find((k) => k.slug === activeRegion)
    : null;

  const label =
    activeRegion === "alle"
      ? "Område"
      : currentFylke
        ? currentFylke.name
        : currentKommune
          ? currentKommune.kommune
          : "Område";

  const handleSelectFylke = (slug: string) => {
    onRegionChange(slug);
    setOpen(false);
  };

  const handleSelectKommune = (kommune: string) => {
    const slug = kommune.toLowerCase().replace(/\s+/g, "-");
    onRegionChange(slug);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-10 gap-2 px-3.5 font-normal",
            activeRegion !== "alle" &&
              "border-primary/50 bg-primary/5 text-primary"
          )}
        >
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate max-w-[100px] sm:max-w-none">{label}</span>
          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        <div className="max-h-96 overflow-y-auto p-1.5">
          {/* Hele Norge */}
          <button
            onClick={() => {
              onRegionChange("alle");
              setOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent touch-manipulation",
              activeRegion === "alle" && "text-primary"
            )}
          >
            <FilterCheckbox checked={activeRegion === "alle"} />
            <span className="flex-1 text-left">Hele Norge</span>
            <span className="text-[11px] text-muted-foreground">
              {totalJobs}
            </span>
          </button>

          <div className="mx-3 my-1.5 h-px bg-border" />

          {/* Fylker */}
          {FYLKER.map((fylke) => {
            const isExpanded = expanded === fylke.slug;
            const isFylkeActive = activeRegion === fylke.slug;
            const fylkeJobCount = fylkeCounts[fylke.slug] ?? 0;
            // Check if any kommune in this fylke is active
            const hasActiveKommune = fylke.kommuner.some(
              (k) => activeRegion === k.toLowerCase().replace(/\s+/g, "-")
            );

            return (
              <div key={fylke.slug}>
                <div className="flex items-center">
                  <button
                    onClick={() => handleSelectFylke(fylke.slug)}
                    className={cn(
                      "flex flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent touch-manipulation",
                      (isFylkeActive || hasActiveKommune) && "font-medium text-primary"
                    )}
                  >
                    <FilterCheckbox checked={isFylkeActive} />
                    <span className="flex-1 text-left">{fylke.name}</span>
                    {fylkeJobCount > 0 && (
                      <span className="text-[11px] text-muted-foreground">
                        {fylkeJobCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() =>
                      setExpanded(isExpanded ? null : fylke.slug)
                    }
                    aria-label={isExpanded ? `Skjul kommuner i ${fylke.name}` : `Vis kommuner i ${fylke.name}`}
                    className="shrink-0 mr-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors touch-manipulation"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Kommuner */}
                {isExpanded && (
                  <div className="ml-5 border-l-2 border-border/60 pl-3 mb-1">
                    {fylke.kommuner.map((kommune) => {
                      const kSlug = kommune
                        .toLowerCase()
                        .replace(/\s+/g, "-");
                      const isKActive = activeRegion === kSlug;
                      const kJobCount = kommuneCounts[kSlug] ?? 0;
                      return (
                        <button
                          key={kommune}
                          onClick={() => handleSelectKommune(kommune)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent touch-manipulation",
                            isKActive && "font-medium text-primary"
                          )}
                        >
                          <FilterCheckbox checked={isKActive} />
                          <span className="flex-1 text-left">{kommune}</span>
                          {kJobCount > 0 && (
                            <span className="text-[11px] text-muted-foreground">
                              {kJobCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ─── Checkbox indicator (touch-friendly size) ─── */

function FilterCheckbox({ checked }: { checked: boolean }) {
  return (
    <div
      className={cn(
        "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border-[1.5px] transition-colors",
        checked
          ? "border-primary bg-primary text-primary-foreground"
          : "border-muted-foreground/40"
      )}
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </div>
  );
}

/* ─── Main FilterBar ─── */

export function FilterBar({
  categories,
  activeCategories,
  activeRegion,
  activeBudget,
  sort,
  allJobs,
  onToggleCategory,
  onClearCategories,
  onRegionChange,
  onBudgetChange,
  onSortChange,
  onResetAll,
  isRecommendedView,
}: {
  categories: CategoryOption[];
  activeCategories: string[];
  activeRegion: string;
  activeBudget: string;
  sort: string;
  allJobs: { city: string | null }[];
  onToggleCategory: (slug: string) => void;
  onClearCategories: () => void;
  onRegionChange: (slug: string) => void;
  onBudgetChange: (slug: string) => void;
  onSortChange: (v: string) => void;
  onResetAll: () => void;
  isRecommendedView?: boolean;
}) {
  const hasFilters =
    activeCategories.length > 0 ||
    activeRegion !== "alle" ||
    activeBudget !== "alle";

  // Build removable tags
  const activeTags: { key: string; label: string; onRemove: () => void }[] =
    [];

  for (const slug of activeCategories) {
    const cat = categories.find((c) => c.slug === slug);
    if (cat) {
      activeTags.push({
        key: `cat-${slug}`,
        label: cat.name,
        onRemove: () => onToggleCategory(slug),
      });
    }
  }

  if (activeRegion !== "alle") {
    const fylke = FYLKER.find((f) => f.slug === activeRegion);
    const label = fylke
      ? fylke.name
      : activeRegion
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
    activeTags.push({
      key: `region-${activeRegion}`,
      label,
      onRemove: () => onRegionChange("alle"),
    });
  }

  if (activeBudget !== "alle") {
    const budget = BUDGET_OPTIONS.find((b) => b.slug === activeBudget);
    if (budget) {
      activeTags.push({
        key: `budget-${activeBudget}`,
        label: budget.label,
        onRemove: () => onBudgetChange("alle"),
      });
    }
  }

  return (
    <div className="space-y-3">
      {/* Row 1: Dropdowns + filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Sort */}
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="h-10 w-auto min-w-[150px]">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {isRecommendedView && (
              <SelectItem value="match">Beste treff</SelectItem>
            )}
            <SelectItem value="newest">Nyeste først</SelectItem>
            <SelectItem value="budget_desc">Høyeste budsjett</SelectItem>
            <SelectItem value="budget_asc">Laveste budsjett</SelectItem>
            <SelectItem value="deadline">Frist</SelectItem>
          </SelectContent>
        </Select>

        <div className="h-6 w-px bg-border hidden sm:block" />

        {/* Category (searchable popover) */}
        <CategoryPopover
          categories={categories}
          activeCategories={activeCategories}
          onToggleCategory={onToggleCategory}
          onClearAll={onClearCategories}
        />

        {/* Region (hierarchical popover) */}
        <RegionPopover
          activeRegion={activeRegion}
          onRegionChange={onRegionChange}
          jobs={allJobs}
        />

        <div className="h-6 w-px bg-border hidden sm:block" />

        {/* Budget pills — few options, keep as chips */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <span className="text-xs font-medium text-muted-foreground shrink-0 hidden sm:block">
            Budsjett:
          </span>
          {BUDGET_OPTIONS.map((opt) => {
            const isActive = activeBudget === opt.slug;
            return (
              <button
                key={opt.slug}
                onClick={() => onBudgetChange(opt.slug)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer touch-manipulation",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Active filter badges + reset */}
      {activeTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Aktive filtre:</span>
          {activeTags.map((tag) => (
            <button
              key={tag.key}
              onClick={tag.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/15 transition-colors cursor-pointer touch-manipulation"
            >
              {tag.label}
              <X className="h-3.5 w-3.5" />
            </button>
          ))}
          <button
            onClick={onResetAll}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2 ml-1 touch-manipulation"
          >
            Nullstill alle
          </button>
        </div>
      )}
    </div>
  );
}
