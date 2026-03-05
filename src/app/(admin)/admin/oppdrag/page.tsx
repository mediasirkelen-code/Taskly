"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn, formatNOK } from "@/lib/utils";
import { AdminDataTable, type Column } from "@/components/admin/admin-data-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Badge } from "@/components/ui/badge";

interface Job {
  id: string;
  title: string;
  status: string;
  budget_min: number | null;
  budget_max: number | null;
  moderation_status: string;
  moderation_note: string | null;
  created_at: string;
  consumer_id: string;
  profiles: { full_name: string | null } | null;
}

const MODERATION_FILTERS = [
  { value: "all", label: "Alle" },
  { value: "pending", label: "Venter" },
  { value: "approved", label: "Godkjent" },
  { value: "flagged", label: "Flagget" },
  { value: "rejected", label: "Avvist" },
];

const STATUS_LABELS: Record<string, string> = {
  open: "Apen",
  in_progress: "Pagar",
  completed: "Fullfort",
  cancelled: "Avbrutt",
};

const MODERATION_LABELS: Record<string, string> = {
  pending: "Venter",
  approved: "Godkjent",
  rejected: "Avvist",
  flagged: "Flagget",
};

export default function OppdragPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [moderationFilter, setModerationFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const limit = 20;
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search input
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, moderationFilter]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (moderationFilter !== "all") params.set("moderation", moderationFilter);

      const res = await fetch(`/api/admin/jobs?${params}`);
      const data = await res.json();
      if (res.ok) {
        setJobs(data.jobs);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, moderationFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const totalPages = Math.ceil(total / limit);

  function formatBudget(min: number | null, max: number | null): string {
    if (min != null && max != null) {
      return `${formatNOK(min)} - ${formatNOK(max)}`;
    }
    if (min != null) return formatNOK(min);
    if (max != null) return formatNOK(max);
    return "Ikke spesifisert";
  }

  const columns: Column<Job>[] = [
    {
      key: "title",
      label: "Oppdrag",
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-navy-950">{row.title}</p>
          <p className="truncate text-xs text-muted-navy">
            {row.profiles?.full_name || "Ukjent bruker"}
          </p>
        </div>
      ),
    },
    {
      key: "budget",
      label: "Budsjett",
      render: (row) => (
        <span className="text-navy-700">
          {formatBudget(row.budget_min, row.budget_max)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge
          className={cn(
            "text-xs",
            row.status === "open" && "bg-navy-100 text-navy-600",
            row.status === "in_progress" && "bg-coral-100 text-coral-700",
            row.status === "completed" && "bg-navy-100 text-navy-700",
            row.status === "cancelled" && "bg-navy-100 text-muted-navy"
          )}
        >
          {STATUS_LABELS[row.status] || row.status}
        </Badge>
      ),
    },
    {
      key: "moderation",
      label: "Moderering",
      render: (row) => (
        <Badge
          className={cn(
            "text-xs",
            row.moderation_status === "approved" && "bg-navy-100 text-navy-700",
            row.moderation_status === "pending" && "bg-coral-100 text-coral-700",
            row.moderation_status === "rejected" && "bg-red-100 text-red-700",
            row.moderation_status === "flagged" && "bg-orange-100 text-orange-700"
          )}
        >
          {MODERATION_LABELS[row.moderation_status] || row.moderation_status}
        </Badge>
      ),
    },
    {
      key: "created_at",
      label: "Opprettet",
      render: (row) => (
        <span className="text-muted-navy">
          {new Date(row.created_at).toLocaleDateString("nb-NO")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Oppdrag</h1>
        <p className="mt-1 text-sm text-muted-navy">
          Administrer og moderer alle oppdrag pa plattformen
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-navy" />
        <input
          type="text"
          placeholder="Sok etter tittel..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-navy-200 bg-white py-2 pl-10 pr-4 text-sm text-navy-950 placeholder:text-muted-navy focus:border-navy-500 focus:outline-none focus:ring-1 focus:ring-navy-500"
        />
      </div>

      {/* Moderation filter */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-navy">Moderering:</span>
        <div className="flex gap-1">
          {MODERATION_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setModerationFilter(f.value)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                moderationFilter === f.value
                  ? "bg-navy-600 text-white"
                  : "text-navy-500 hover:bg-navy-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
        </div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={jobs}
          keyExtractor={(row) => row.id}
          onRowClick={(row) => router.push(`/admin/oppdrag/${row.id}`)}
          emptyMessage="Ingen oppdrag funnet"
        />
      )}

      {/* Pagination */}
      {!loading && totalPages > 0 && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
