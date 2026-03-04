"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { Badge } from "@/components/ui/badge";
import { formatNOK } from "@/lib/utils";
import {
  Users,
  Briefcase,
  CreditCard,
  Scale,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

interface DashboardData {
  stats: {
    totalUsers: number;
    consumers: number;
    businesses: number;
    openJobs: number;
    totalPayments: number;
    weeklyRevenue: number;
    openDisputes: number;
  };
  projection: {
    openJobsBudgetTotal: number;
    openJobsCommission: number;
    openJobsCount: number;
    escrowPending: number;
    escrowPendingCount: number;
  };
  moderation: {
    pending: number;
    flagged: number;
  };
  recentUsers: {
    id: string;
    full_name: string | null;
    role: string;
    avatar_url: string | null;
    created_at: string;
  }[];
  recentAudit: {
    id: string;
    admin_id: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    created_at: string;
  }[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "nå";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}t`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "God morgen";
  if (hour < 17) return "God ettermiddag";
  return "God kveld";
}

const WEEKDAY_LABELS = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];

function buildMockChartData(weeklyRevenue: number) {
  // Distribute weekly revenue across 7 days with slight variance
  const base = weeklyRevenue / 7;
  const factors = [0.8, 1.1, 1.3, 0.9, 1.2, 0.7, 1.0];
  return WEEKDAY_LABELS.map((day, i) => ({
    day,
    inntekt: Math.round(base * factors[i]),
  }));
}

const roleLabelMap: Record<string, string> = {
  consumer: "Forbruker",
  business: "Bedrift",
  admin: "Admin",
};

const actionLabelMap: Record<string, string> = {
  "user.suspend": "Suspenderte bruker",
  "user.reinstate": "Gjenopprettet bruker",
  "job.approve": "Godkjente oppdrag",
  "job.reject": "Avviste oppdrag",
  "dispute.resolve": "Løste tvist",
  "payment.refund": "Refunderte betaling",
};

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                  */
/* ------------------------------------------------------------------ */

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded bg-muted" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-48 rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-72 rounded-xl bg-muted lg:col-span-2" />
        <div className="h-72 rounded-xl bg-muted" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                              */
/* ------------------------------------------------------------------ */

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.status === 401) {
          router.replace("/logg-inn");
          return;
        }
        if (!res.ok) throw new Error("Kunne ikke hente dashboard-data");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Ukjent feil");
      }
    }
    load();
  }, [router]);

  if (error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!data) return <DashboardSkeleton />;

  const chartData = buildMockChartData(data.stats.weeklyRevenue);

  return (
    <div className="space-y-6">
      {/* ---- Greeting ---- */}
      <h1 className="text-2xl font-bold text-slate-900">
        {greeting()} <span className="text-slate-700">&#x1f44b;</span>
      </h1>

      {/* ---- KPI cards ---- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          label="Total brukere"
          value={data.stats.totalUsers.toLocaleString("nb-NO")}
          icon={Users}
          variant="teal"
        />
        <AdminStatCard
          label="Aktive oppdrag"
          value={data.stats.openJobs}
          icon={Briefcase}
          variant="teal"
        />
        <AdminStatCard
          label="Inntekter (7d)"
          value={formatNOK(data.stats.weeklyRevenue)}
          icon={CreditCard}
          variant="terracotta"
        />
        <AdminStatCard
          label="Åpne tvister"
          value={data.stats.openDisputes}
          icon={Scale}
          variant="danger"
          badge={data.stats.openDisputes > 0 ? `${data.stats.openDisputes} aktive` : undefined}
          onClick={() => router.push("/admin/tvister")}
        />
      </div>

      {/* ---- Revenue projection card ---- */}
      <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Inntektsprognose
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-gray-500">Åpne oppdrag (budsjett)</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatNOK(data.projection.openJobsBudgetTotal)}
            </p>
            <p className="text-xs text-gray-400">
              {data.projection.openJobsCount} oppdrag
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Estimert provisjon (12 %)</p>
            <p className="mt-1 text-xl font-bold text-rose-600">
              {formatNOK(data.projection.openJobsCommission)}
            </p>
            <p className="text-xs text-gray-400">fra åpne oppdrag</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">I escrow (ventende)</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatNOK(data.projection.escrowPending)}
            </p>
            <p className="text-xs text-gray-400">
              {data.projection.escrowPendingCount} betalinger
            </p>
          </div>
        </div>
      </div>

      {/* ---- Chart + Moderation sidebar ---- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Chart */}
        <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Inntekter siste 7 dager
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v} kr`}
                />
                <Tooltip
                  formatter={(value: number | undefined) => [
                    formatNOK(value ?? 0),
                    "Inntekt",
                  ]}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #e5e7eb",
                    fontSize: 13,
                  }}
                />
                <Bar
                  dataKey="inntekt"
                  fill="#2E6BB5"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Moderation + AI panel */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Moderering
            </h2>
            <div className="space-y-3">
              <Link
                href="/admin/oppdrag?status=pending"
                className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-3 transition-colors hover:bg-amber-100"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-900">
                    Venter på godkjenning
                  </span>
                </div>
                <Badge className="bg-amber-200 text-amber-800">
                  {data.moderation.pending}
                </Badge>
              </Link>
              <Link
                href="/admin/oppdrag?status=flagged"
                className="flex items-center justify-between rounded-lg bg-red-50 px-4 py-3 transition-colors hover:bg-red-100"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-900">
                    Flagget innhold
                  </span>
                </div>
                <Badge className="bg-red-200 text-red-800">
                  {data.moderation.flagged}
                </Badge>
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-slate-700" />
              <h2 className="text-lg font-semibold text-slate-900">AI-innsikt</h2>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              AI-drevet analyse og anbefalinger kommer snart. Denne modulen vil
              oppsummere trender, flagge risiko og foreslå handlinger.
            </p>
          </div>
        </div>
      </div>

      {/* ---- Recent registrations + Activity feed ---- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Recent registrations */}
        <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Siste registreringer
            </h2>
            <Link
              href="/admin/brukere"
              className="text-sm font-medium text-slate-700 hover:underline"
            >
              Se alle
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                  <th className="pb-2 font-medium">Bruker</th>
                  <th className="pb-2 font-medium">Rolle</th>
                  <th className="pb-2 font-medium text-right">Registrert</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-700/10 text-xs font-semibold text-slate-700">
                          {user.full_name
                            ? user.full_name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "?"}
                        </div>
                        <Link
                          href={`/admin/brukere/${user.id}`}
                          className="font-medium text-slate-900 hover:underline"
                        >
                          {user.full_name || "Uten navn"}
                        </Link>
                      </div>
                    </td>
                    <td>
                      <Badge
                        variant="outline"
                        className="text-xs"
                      >
                        {roleLabelMap[user.role] || user.role}
                      </Badge>
                    </td>
                    <td className="text-right text-gray-500">
                      {relativeTime(user.created_at)} siden
                    </td>
                  </tr>
                ))}
                {data.recentUsers.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-gray-400">
                      Ingen brukere ennå
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity feed */}
        <div className="rounded-xl border border-slate-900/6 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Aktivitetslogg
          </h2>
          <div className="space-y-3">
            {data.recentAudit.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0"
              >
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-700/10">
                  <div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-900">
                    {actionLabelMap[entry.action] || entry.action}
                  </p>
                  <p className="truncate text-xs text-gray-400">
                    {entry.entity_type}
                    {entry.entity_id && (
                      <span> &middot; {entry.entity_id.slice(0, 8)}</span>
                    )}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-gray-400">
                  {relativeTime(entry.created_at)}
                </span>
              </div>
            ))}
            {data.recentAudit.length === 0 && (
              <p className="py-4 text-center text-sm text-gray-400">
                Ingen aktivitet ennå
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
