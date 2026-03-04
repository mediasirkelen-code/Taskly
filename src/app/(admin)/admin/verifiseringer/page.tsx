"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, ExternalLink, Check, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface BusinessProfile {
  full_name: string | null;
  avatar_url: string | null;
}

interface Business {
  id: string;
  company_name: string;
  org_number: string | null;
  verification_status: string;
  city: string | null;
  postal_code: string | null;
  brreg_company_name: string | null;
  brreg_address: string | null;
  brreg_city: string | null;
  brreg_postal_code: string | null;
  brreg_org_form: string | null;
  rejection_reason: string | null;
  verified_at: string | null;
  verified_by: string | null;
  verified_role: string | null;
  verified_person_name: string | null;
  verification_method: string | null;
  bankid_unique_id: string | null;
  created_at: string;
  profile_id: string | null;
  profile: BusinessProfile | null;
}

type Tab = "pending" | "verified" | "rejected";

const TAB_CONFIG: { key: Tab; label: string }[] = [
  { key: "pending", label: "Venter" },
  { key: "verified", label: "Godkjent" },
  { key: "rejected", label: "Avvist" },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Initials({ name }: { name: string | null }) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700/10 text-xs font-semibold text-slate-700">
      {initials}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data comparison row                                                */
/* ------------------------------------------------------------------ */

function ComparisonRow({
  label,
  userValue,
  brregValue,
}: {
  label: string;
  userValue: string | null;
  brregValue: string | null;
}) {
  const match =
    userValue && brregValue
      ? userValue.toLowerCase().trim() === brregValue.toLowerCase().trim()
      : !userValue && !brregValue;

  return (
    <div className="grid grid-cols-[140px_1fr_1fr] gap-2 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{userValue || "—"}</span>
      <span
        className={cn(
          "font-medium",
          match ? "text-green-700" : "text-amber-600"
        )}
      >
        {brregValue || "—"}
        {userValue && brregValue && !match && (
          <span className="ml-1 text-xs text-amber-500">(avvik)</span>
        )}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Verification card                                                  */
/* ------------------------------------------------------------------ */

function VerificationCard({
  business,
  onAction,
}: {
  business: Business;
  onAction: () => void;
}) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAction(action: "approve" | "reject") {
    setLoading(action);
    setError(null);

    try {
      const res = await fetch(`/api/admin/verifications/${business.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reason: action === "reject" ? rejectReason : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Noe gikk galt");
        return;
      }

      setRejectOpen(false);
      setRejectReason("");
      onAction();
    } catch {
      setError("Nettverksfeil — prøv igjen");
    } finally {
      setLoading(null);
    }
  }

  const isPending = business.verification_status === "pending";
  const isBankIdVerified = business.verification_method !== null;

  return (
    <>
      <div
        className={cn(
          "rounded-xl border bg-white shadow-sm",
          isPending
            ? "border-amber-200 bg-amber-50/20"
            : business.verification_status === "verified"
              ? "border-green-200"
              : "border-red-200"
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <Initials name={business.profile?.full_name ?? null} />
            <div>
              <h3 className="text-base font-semibold text-gray-900">
                {business.company_name}
              </h3>
              <p className="text-xs text-gray-500">
                {business.profile?.full_name || "Ukjent eier"} — Registrert{" "}
                {formatDate(business.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isBankIdVerified && business.verification_status === "verified" && (
              <Badge className="bg-emerald-100 text-emerald-800 text-xs gap-1">
                <ShieldCheck className="h-3 w-3" />
                {business.verification_method === "vipps" ? "Vipps" : "BankID"}
              </Badge>
            )}
            <Badge
              className={cn(
                "text-xs",
                isPending
                  ? "bg-amber-100 text-amber-700"
                  : business.verification_status === "verified"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
              )}
            >
              {isPending
                ? "Venter"
                : business.verification_status === "verified"
                  ? "Godkjent"
                  : "Avvist"}
            </Badge>
          </div>
        </div>

        {/* Data comparison */}
        <div className="px-6 py-4">
          <div className="mb-3 grid grid-cols-[140px_1fr_1fr] gap-2 text-xs font-medium text-gray-400 uppercase tracking-wider">
            <span>Felt</span>
            <span>Oppgitt av bruker</span>
            <span>Fra Brreg</span>
          </div>
          <div className="space-y-2">
            <ComparisonRow
              label="Firma"
              userValue={business.company_name}
              brregValue={business.brreg_company_name}
            />
            <ComparisonRow
              label="Org.nummer"
              userValue={business.org_number}
              brregValue={business.org_number}
            />
            <ComparisonRow
              label="Poststed"
              userValue={business.city}
              brregValue={business.brreg_city}
            />
            <ComparisonRow
              label="Postnummer"
              userValue={business.postal_code}
              brregValue={business.brreg_postal_code}
            />
            <ComparisonRow
              label="Adresse"
              userValue={null}
              brregValue={business.brreg_address}
            />
            {business.brreg_org_form && (
              <div className="grid grid-cols-[140px_1fr_1fr] gap-2 text-sm">
                <span className="text-gray-500">Organisasjonsform</span>
                <span />
                <span className="font-medium text-gray-700">
                  {business.brreg_org_form}
                </span>
              </div>
            )}
          </div>

          {/* External Brreg link */}
          {business.org_number && (
            <a
              href={`https://data.brreg.no/enhetsregisteret/oppslag/enheter/${business.org_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Se i Brreg
            </a>
          )}
        </div>

        {/* Rejection reason (for rejected) */}
        {business.verification_status === "rejected" &&
          business.rejection_reason && (
            <div className="mx-6 mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <span className="font-medium">Avvisningsgrunn: </span>
              {business.rejection_reason}
            </div>
          )}

        {/* Verified info */}
        {business.verification_status === "verified" && business.verified_at && (
          <div className="mx-6 mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {isBankIdVerified ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="h-4 w-4 text-green-700" />
                  Automatisk verifisert via{" "}
                  {business.verification_method === "vipps" ? "Vipps" : "BankID"}
                </div>
                <p className="text-green-700">
                  {business.verified_person_name} — {business.verified_role}
                </p>
                <p className="text-xs text-green-600">
                  {formatDate(business.verified_at)}
                </p>
              </div>
            ) : (
              <>Godkjent {formatDate(business.verified_at)}</>
            )}
          </div>
        )}

        {/* Action buttons (only for pending) */}
        {isPending && (
          <div className="flex items-center gap-2 border-t border-gray-100 px-6 py-4">
            <Button
              size="sm"
              className="bg-green-600 text-white hover:bg-green-700"
              onClick={() => handleAction("approve")}
              disabled={loading !== null}
            >
              {loading === "approve" ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Behandler...
                </span>
              ) : (
                <>
                  <Check className="mr-1.5 h-4 w-4" />
                  Godkjenn
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:bg-red-50"
              onClick={() => {
                setRejectReason("");
                setError(null);
                setRejectOpen(true);
              }}
              disabled={loading !== null}
            >
              <X className="mr-1.5 h-4 w-4" />
              Avvis
            </Button>

            {error && (
              <p className="ml-2 text-xs text-red-600">{error}</p>
            )}
          </div>
        )}
      </div>

      {/* Rejection dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avvis verifisering</DialogTitle>
            <DialogDescription>
              Skriv en begrunnelse for hvorfor verifiseringen av{" "}
              <span className="font-semibold">{business.company_name}</span>{" "}
              avvises. Denne sendes som varsel til bedriftseieren.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Skriv begrunnelse..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setRejectOpen(false)}
                disabled={loading !== null}
              >
                Avbryt
              </Button>
              <Button
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={() => handleAction("reject")}
                disabled={loading !== null || !rejectReason.trim()}
              >
                {loading === "reject" ? (
                  <span className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Behandler...
                  </span>
                ) : (
                  "Avvis verifisering"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

function VerificationSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-64 rounded-xl bg-muted" />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page component                                                     */
/* ------------------------------------------------------------------ */

export default function VerifiseringerPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("pending");
  const [counts, setCounts] = useState<Record<Tab, number>>({
    pending: 0,
    verified: 0,
    rejected: 0,
  });

  const fetchBusinesses = useCallback(async (status: Tab) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/verifications?status=${status}`);
      if (res.ok) {
        const data: Business[] = await res.json();
        setBusinesses(data);
        setCounts((prev) => ({ ...prev, [status]: data.length }));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch initial counts for all tabs
  useEffect(() => {
    async function fetchAllCounts() {
      const statuses: Tab[] = ["pending", "verified", "rejected"];
      const results = await Promise.all(
        statuses.map(async (s) => {
          try {
            const res = await fetch(`/api/admin/verifications?status=${s}`);
            if (res.ok) {
              const data: Business[] = await res.json();
              return { status: s, count: data.length };
            }
          } catch {
            // ignore
          }
          return { status: s, count: 0 };
        })
      );
      const newCounts: Record<Tab, number> = { pending: 0, verified: 0, rejected: 0 };
      for (const r of results) {
        newCounts[r.status] = r.count;
      }
      setCounts(newCounts);
    }
    fetchAllCounts();
  }, []);

  useEffect(() => {
    fetchBusinesses(tab);
  }, [tab, fetchBusinesses]);

  function handleAction() {
    fetchBusinesses(tab);
    // Also refresh the pending count
    if (tab !== "pending") {
      fetch("/api/admin/verifications?status=pending")
        .then((res) => res.json())
        .then((data: Business[]) => {
          setCounts((prev) => ({ ...prev, pending: data.length }));
        })
        .catch(() => {});
    }
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
          <ShieldCheck className="h-5 w-5 text-slate-700" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Verifiseringer</h1>
          <p className="text-sm text-gray-500">
            Gjennomga og behandle bedriftsverifiseringer
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1">
        {TAB_CONFIG.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              tab === key
                ? "bg-slate-700 text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            {label} ({counts[key]})
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <VerificationSkeleton />
      ) : businesses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <Search className="h-8 w-8 text-gray-400" />
          </div>
          <p className="mt-4 text-sm font-medium text-gray-900">
            {tab === "pending"
              ? "Ingen ventende verifiseringer"
              : tab === "verified"
                ? "Ingen godkjente bedrifter"
                : "Ingen avviste verifiseringer"}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {tab === "pending"
              ? "Alle bedriftsverifiseringer er behandlet."
              : tab === "verified"
                ? "Ingen bedrifter har blitt godkjent enna."
                : "Ingen verifiseringer har blitt avvist enna."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {businesses.map((business) => (
            <VerificationCard
              key={business.id}
              business={business}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}
