"use client";

import { useCallback, useEffect, useState } from "react";
import { Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { DisputeCard } from "@/components/admin/dispute-card";

interface Dispute {
  id: string;
  job_id: string;
  payment_id: string;
  reason: string;
  description: string | null;
  status: string;
  resolution: string | null;
  resolution_amount: number | null;
  resolved_at: string | null;
  created_at: string;
  jobs: { id: string; title: string; consumer_id: string } | null;
  payments: { id: string; amount: number; platform_fee: number } | null;
  opener: { id: string; full_name: string | null; avatar_url: string | null } | null;
  consumer: { id: string; full_name: string | null; avatar_url: string | null } | null;
}

type Tab = "open" | "resolved";

export default function TvisterPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("open");

  const fetchDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/disputes");
      if (res.ok) {
        const data = await res.json();
        setDisputes(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDisputes();
  }, [fetchDisputes]);

  const openDisputes = disputes.filter((d) => d.status === "open");
  const resolvedDisputes = disputes.filter((d) => d.status === "resolved");
  const filtered = tab === "open" ? openDisputes : resolvedDisputes;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
          <Scale className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tvister</h1>
          <p className="text-sm text-gray-500">
            Administrer tvister mellom oppdragsgivere og bedrifter
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1">
        <button
          onClick={() => setTab("open")}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            tab === "open"
              ? "bg-slate-700 text-white"
              : "text-gray-600 hover:bg-gray-100"
          )}
        >
          Apne ({openDisputes.length})
        </button>
        <button
          onClick={() => setTab("resolved")}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            tab === "resolved"
              ? "bg-slate-700 text-white"
              : "text-gray-600 hover:bg-gray-100"
          )}
        >
          Loste ({resolvedDisputes.length})
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-slate-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <Scale className="h-8 w-8 text-gray-400" />
          </div>
          <p className="mt-4 text-sm font-medium text-gray-900">
            {tab === "open" ? "Ingen apne tvister" : "Ingen loste tvister"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {tab === "open"
              ? "Det er for tiden ingen uloste tvister."
              : "Ingen tvister har blitt lost enna."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((dispute) => (
            <DisputeCard
              key={dispute.id}
              dispute={dispute}
              onResolved={fetchDisputes}
            />
          ))}
        </div>
      )}
    </div>
  );
}
