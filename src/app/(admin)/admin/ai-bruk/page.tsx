"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle, Clock, AlertTriangle, Percent } from "lucide-react";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { AdminDataTable, type Column } from "@/components/admin/admin-data-table";
import { Badge } from "@/components/ui/badge";

interface AiSummary {
  total: number;
  completed: number;
  pending: number;
  failed: number;
  successRate: number;
}

interface EmbeddingEntry {
  id: string;
  target_type: string;
  target_id: string;
  status: string;
  attempts: number;
  error: string | null;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-navy-100 text-navy-700",
  pending: "bg-coral-100 text-coral-700",
  failed: "bg-red-100 text-red-700",
};

const STATUS_LABELS: Record<string, string> = {
  completed: "Fullfort",
  pending: "Ventende",
  failed: "Feilet",
};

export default function AiBrukPage() {
  const [summary, setSummary] = useState<AiSummary>({
    total: 0,
    completed: 0,
    pending: 0,
    failed: 0,
    successRate: 0,
  });
  const [recent, setRecent] = useState<EmbeddingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ai-usage");
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
        setRecent(data.recent);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns: Column<EmbeddingEntry>[] = [
    {
      key: "target_type",
      label: "Type",
      render: (row) => (
        <span className="font-medium text-navy-950">{row.target_type}</span>
      ),
    },
    {
      key: "target_id",
      label: "Mål-ID",
      render: (row) => (
        <span className="font-mono text-xs text-muted-navy">
          {row.target_id.slice(0, 8)}...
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
            STATUS_STYLES[row.status] || "bg-navy-100 text-navy-700"
          )}
        >
          {STATUS_LABELS[row.status] || row.status}
        </Badge>
      ),
    },
    {
      key: "attempts",
      label: "Forsok",
      render: (row) => (
        <span className="text-navy-700">{row.attempts}</span>
      ),
    },
    {
      key: "error",
      label: "Feil",
      render: (row) => (
        <span className="max-w-[200px] truncate text-xs text-muted-navy" title={row.error || undefined}>
          {row.error ? (row.error.length > 40 ? row.error.slice(0, 40) + "..." : row.error) : "-"}
        </span>
      ),
    },
    {
      key: "created_at",
      label: "Opprettet",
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
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-navy-950">AI-bruk</h1>
        <p className="mt-1 text-sm text-muted-navy">
          Embedding-ko og AI-forbruk
        </p>
      </div>

      {/* Summary stat cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              label="Totalt behandlet"
              value={summary.completed}
              icon={CheckCircle}
              variant="teal"
            />
            <AdminStatCard
              label="Ventende"
              value={summary.pending}
              icon={Clock}
              variant="teal"
            />
            <AdminStatCard
              label="Feilet"
              value={summary.failed}
              icon={AlertTriangle}
              variant="danger"
            />
            <AdminStatCard
              label="Suksessrate"
              value={`${summary.successRate}%`}
              icon={Percent}
              variant="teal"
            />
          </div>

          {/* Recent entries table */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-navy-950">
              Siste oppforinger
            </h2>
            <AdminDataTable
              columns={columns}
              data={recent}
              keyExtractor={(row) => row.id}
              emptyMessage="Ingen embedding-oppforinger funnet"
            />
          </div>
        </>
      )}
    </div>
  );
}
