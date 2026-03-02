"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

export function JobFiltersSidebar({
  search,
  sort,
  city,
  budgetMin,
  budgetMax,
  onSearchChange,
  onSortChange,
  onCityChange,
  onBudgetMinChange,
  onBudgetMaxChange,
  onReset,
}: {
  search: string;
  sort: string;
  city: string;
  budgetMin: number | null;
  budgetMax: number | null;
  onSearchChange: (v: string) => void;
  onSortChange: (v: string) => void;
  onCityChange: (v: string) => void;
  onBudgetMinChange: (v: number | null) => void;
  onBudgetMaxChange: (v: number | null) => void;
  onReset: () => void;
}) {
  const hasFilters = search || city || budgetMin || budgetMax || sort !== "newest";

  return (
    <div className="space-y-5">
      {/* Search */}
      <div>
        <Label htmlFor="search" className="text-sm font-medium">
          Søk
        </Label>
        <div className="relative mt-1.5">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Søk i oppdrag..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <Label className="text-sm font-medium">Sorter etter</Label>
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="mt-1.5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Nyeste først</SelectItem>
            <SelectItem value="budget_desc">Høyeste budsjett</SelectItem>
            <SelectItem value="budget_asc">Laveste budsjett</SelectItem>
            <SelectItem value="deadline">Frist</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* City */}
      <div>
        <Label htmlFor="city" className="text-sm font-medium">
          Sted
        </Label>
        <Input
          id="city"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          placeholder="F.eks. Oslo, Bergen..."
          className="mt-1.5"
        />
      </div>

      {/* Budget range */}
      <div>
        <Label className="text-sm font-medium">Budsjett (kr)</Label>
        <div className="mt-1.5 flex gap-2">
          <Input
            type="number"
            value={budgetMin ?? ""}
            onChange={(e) =>
              onBudgetMinChange(e.target.value ? Number(e.target.value) : null)
            }
            placeholder="Min"
          />
          <Input
            type="number"
            value={budgetMax ?? ""}
            onChange={(e) =>
              onBudgetMaxChange(e.target.value ? Number(e.target.value) : null)
            }
            placeholder="Maks"
          />
        </div>
      </div>

      {/* Reset */}
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={onReset} className="w-full">
          <X className="mr-1.5 h-4 w-4" />
          Nullstill filtre
        </Button>
      )}
    </div>
  );
}
