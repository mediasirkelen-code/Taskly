"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { AdminDataTable, type Column } from "@/components/admin/admin-data-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Badge } from "@/components/ui/badge";

interface AuditEntry {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

const ENTITY_FILTERS = [
  { value: "", label: "Alle typer" },
  { value: "user", label: "Bruker" },
  { value: "job", label: "Oppdrag" },
  { value: "payment", label: "Betaling" },
  { value: "dispute", label: "Tvist" },
];

const ENTITY_BADGE_STYLES: Record<string, string> = {
  user: "bg-navy-100 text-navy-600",
  job: "bg-purple-100 text-purple-700",
  payment: "bg-coral-100 text-coral-700",
  dispute: "bg-red-100 text-red-700",
};

export default function AktivitetsloggPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [entityType, setEntityType] = useState("");
  const [loading, setLoading] = useState(true);
  const limit = 30;

  // Reset page when filter changes
  useEffect(() => {
    setPage(1);
  }, [entityType]);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (entityType) params.set("entity_type", entityType);

      const res = await fetch(`/api/admin/audit-log?${params}`);
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries);
        setTotal(data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [page, entityType]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const totalPages = Math.ceil(total / limit);

  function summarizeDetails(details: Record<string, unknown>): string {
    const keys = Object.keys(details);
    if (keys.length === 0) return "-";
    return keys.join(", ");
  }

  const columns: Column<AuditEntry>[] = [
    {
      key: "created_at",
      label: "Tidspunkt",
      render: (row) => (
        <span className="whitespace-nowrap text-muted-navy">
          {new Date(row.created_at).toLocaleString("nb-NO", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "admin_id",
      label: "Admin",
      render: (row) => (
        <span className="font-mono text-xs text-navy-500">
          {row.admin_id.slice(0, 8)}...
        </span>
      ),
    },
    {
      key: "action",
      label: "Handling",
      render: (row) => (
        <span className="font-medium text-navy-950">{row.action}</span>
      ),
    },
    {
      key: "entity_type",
      label: "Type",
      render: (row) => (
        <Badge
          className={cn(
            "text-xs",
            ENTITY_BADGE_STYLES[row.entity_type] || "bg-navy-100 text-navy-700"
          )}
        >
          {row.entity_type}
        </Badge>
      ),
    },
    {
      key: "entity_id",
      label: "ID",
      render: (row) => (
        <span className="font-mono text-xs text-muted-navy">
          {row.entity_id ? row.entity_id.slice(0, 8) : "-"}
        </span>
      ),
    },
    {
      key: "details",
      label: "Detaljer",
      render: (row) => (
        <span className="text-xs text-muted-navy">
          {summarizeDetails(row.details)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Aktivitetslogg</h1>
        <p className="mt-1 text-sm text-muted-navy">
          Oversikt over admin-handlinger
        </p>
      </div>

      {/* Entity type filter tabs */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-navy">Type:</span>
        <div className="flex gap-1">
          {ENTITY_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setEntityType(f.value)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                entityType === f.value
                  ? "bg-navy-600 text-white"
                  : "text-navy-500 hover:bg-navy-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Data table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
        </div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={entries}
          keyExtractor={(row) => row.id}
          emptyMessage="Ingen loggoppforinger funnet"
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
