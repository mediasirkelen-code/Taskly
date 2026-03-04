"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, BarChart3, Clock } from "lucide-react";
import { cn, formatNOK } from "@/lib/utils";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { AdminDataTable, type Column } from "@/components/admin/admin-data-table";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Badge } from "@/components/ui/badge";

interface Payment {
  id: string;
  amount: number;
  platform_fee: number;
  status: string;
  created_at: string;
  jobs: { id: string; title: string } | null;
  payer: { full_name: string | null } | null;
  payee: { full_name: string | null } | null;
}

interface Summary {
  totalVolume: number;
  platformRevenue: number;
  avgTransaction: number;
  pendingCount: number;
}

const PERIOD_FILTERS = [
  { value: "", label: "Alle" },
  { value: "week", label: "Denne uken" },
  { value: "month", label: "Denne maneden" },
  { value: "quarter", label: "Siste 3 mnd" },
];

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-slate-100 text-slate-700",
};

const STATUS_LABELS: Record<string, string> = {
  completed: "Fullfort",
  pending: "Ventende",
  failed: "Feilet",
  refunded: "Refundert",
};

export default function BetalingerPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState("");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Summary>({
    totalVolume: 0,
    platformRevenue: 0,
    avgTransaction: 0,
    pendingCount: 0,
  });
  const limit = 20;

  // Reset page to 1 when period changes
  useEffect(() => {
    setPage(1);
  }, [period]);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "20",
      ...(period && { period }),
    });
    const res = await fetch(`/api/admin/payments?${params}`);
    if (res.ok) {
      const data = await res.json();
      setPayments(data.payments);
      setTotal(data.total);
      setSummary(data.summary);
    }
    setLoading(false);
  }, [page, period]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const totalPages = Math.ceil(total / limit);

  const columns: Column<Payment>[] = [
    {
      key: "job",
      label: "Oppdrag",
      render: (row) => (
        <span className="font-medium text-gray-900">
          {row.jobs?.title || "Ukjent oppdrag"}
        </span>
      ),
    },
    {
      key: "payer",
      label: "Betaler",
      render: (row) => (
        <span className="text-gray-700">
          {row.payer?.full_name || "Ukjent"}
        </span>
      ),
    },
    {
      key: "payee",
      label: "Mottaker",
      render: (row) => (
        <span className="text-gray-700">
          {row.payee?.full_name || "Ukjent"}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Belop",
      render: (row) => (
        <span className="font-medium text-gray-900">
          {formatNOK(row.amount)}
        </span>
      ),
    },
    {
      key: "platform_fee",
      label: "Gebyr",
      render: (row) => (
        <span className="text-gray-500">{formatNOK(row.platform_fee)}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge
          className={cn(
            "text-xs",
            STATUS_STYLES[row.status] || "bg-gray-100 text-gray-700"
          )}
        >
          {STATUS_LABELS[row.status] || row.status}
        </Badge>
      ),
    },
    {
      key: "created_at",
      label: "Dato",
      render: (row) => (
        <span className="text-gray-500">
          {new Date(row.created_at).toLocaleDateString("nb-NO")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Betalinger</h1>
        <p className="mt-1 text-sm text-gray-500">
          Oversikt over betalinger og inntekter
        </p>
      </div>

      {/* Summary stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total volum"
          value={formatNOK(summary.totalVolume)}
          icon={CreditCard}
          variant="teal"
        />
        <AdminStatCard
          label="Platform inntekt"
          value={formatNOK(summary.platformRevenue)}
          icon={CreditCard}
          variant="terracotta"
        />
        <AdminStatCard
          label="Snitt per betaling"
          value={formatNOK(summary.avgTransaction)}
          icon={BarChart3}
          variant="teal"
        />
        <AdminStatCard
          label="Ventende"
          value={summary.pendingCount}
          icon={Clock}
          variant="teal"
        />
      </div>

      {/* Period filter tabs */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-500">Periode:</span>
        <div className="flex gap-1">
          {PERIOD_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setPeriod(f.value)}
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                period === f.value
                  ? "bg-slate-700 text-white"
                  : "text-gray-600 hover:bg-gray-100"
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-slate-600" />
        </div>
      ) : (
        <AdminDataTable
          columns={columns}
          data={payments}
          keyExtractor={(row) => row.id}
          emptyMessage="Ingen betalinger funnet"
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
