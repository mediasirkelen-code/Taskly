"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Briefcase,
  Calendar,
  CheckCircle,
  Mail,
  MapPin,
  Shield,
  Star,
  User,
} from "lucide-react";
import { cn, formatNOK } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
  is_suspended: boolean;
  suspended_at: string | null;
  suspension_reason: string | null;
  created_at: string;
}

interface Business {
  id: string;
  company_name: string;
  org_number: string | null;
  city: string | null;
  is_verified: boolean;
  avg_rating: number | null;
  total_reviews: number;
}

interface Job {
  id: string;
  title: string;
  status: string;
  budget_min: number | null;
  budget_max: number | null;
  created_at: string;
}

interface Bid {
  id: string;
  job_id: string;
  amount: number;
  status: string;
  created_at: string;
  jobs: { title: string } | null;
}

const ROLE_LABELS: Record<string, string> = {
  consumer: "Forbruker",
  business: "Bedrift",
  admin: "Admin",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Apen",
  in_progress: "Pagar",
  completed: "Fullfort",
  cancelled: "Avbrutt",
  pending: "Venter",
  accepted: "Akseptert",
  rejected: "Avvist",
};

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function BrukerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showSuspendDialog, setShowSuspendDialog] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");

  const fetchUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`);
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setBusiness(data.business);
        setJobs(data.jobs);
        setBids(data.bids);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleSuspend = async () => {
    if (!suspendReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "suspend", reason: suspendReason }),
      });
      if (res.ok) {
        setShowSuspendDialog(false);
        setSuspendReason("");
        await fetchUser();
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unsuspend" }),
      });
      if (res.ok) {
        await fetchUser();
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-24 text-center text-muted-navy">Bruker ikke funnet</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => router.push("/admin/brukere")}
        className="flex items-center gap-1 text-sm text-muted-navy hover:text-navy-950 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til brukere
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column - 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile card */}
          <div className="rounded-xl border border-navy-200 bg-white p-6">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  "flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold",
                  profile.role === "business"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-navy-100 text-navy-600"
                )}
              >
                {getInitials(profile.full_name)}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-navy-950">
                  {profile.full_name || "Uten navn"}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-sm text-muted-navy">
                  <Mail className="h-4 w-4" />
                  {profile.email}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge
                    className={cn(
                      "text-xs",
                      profile.role === "consumer" && "bg-navy-100 text-navy-600",
                      profile.role === "business" && "bg-purple-100 text-purple-700",
                      profile.role === "admin" && "bg-coral-100 text-coral-700"
                    )}
                  >
                    {ROLE_LABELS[profile.role] || profile.role}
                  </Badge>
                  {profile.is_suspended ? (
                    <Badge className="bg-red-100 text-red-700 text-xs">
                      Suspendert
                    </Badge>
                  ) : (
                    <Badge className="bg-navy-100 text-navy-700 text-xs">
                      Aktiv
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Suspension info */}
            {profile.is_suspended && profile.suspension_reason && (
              <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                  <Ban className="h-4 w-4" />
                  Suspenderingsgrunn
                </div>
                <p className="mt-1 text-sm text-red-600">
                  {profile.suspension_reason}
                </p>
                {profile.suspended_at && (
                  <p className="mt-1 text-xs text-red-500">
                    Suspendert{" "}
                    {new Date(profile.suspended_at).toLocaleDateString("nb-NO")}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Business info */}
          {business && (
            <div className="rounded-xl border border-navy-200 bg-white p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-950">
                <Briefcase className="h-5 w-5 text-purple-600" />
                Bedriftsinformasjon
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium uppercase text-muted-navy">
                    Firmanavn
                  </p>
                  <p className="mt-1 font-medium text-navy-950">
                    {business.company_name}
                  </p>
                </div>
                {business.org_number && (
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-navy">
                      Org. nummer
                    </p>
                    <p className="mt-1 font-medium text-navy-950">
                      {business.org_number}
                    </p>
                  </div>
                )}
                {business.city && (
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-navy">
                      Sted
                    </p>
                    <p className="mt-1 flex items-center gap-1 font-medium text-navy-950">
                      <MapPin className="h-3 w-3 text-muted-navy" />
                      {business.city}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-medium uppercase text-muted-navy">
                    Verifisert
                  </p>
                  <p className="mt-1">
                    {business.is_verified ? (
                      <Badge className="bg-navy-100 text-navy-700 text-xs">
                        <CheckCircle className="h-3 w-3" />
                        Verifisert
                      </Badge>
                    ) : (
                      <Badge className="bg-navy-100 text-muted-navy text-xs">
                        Ikke verifisert
                      </Badge>
                    )}
                  </p>
                </div>
                {business.avg_rating !== null && (
                  <div>
                    <p className="text-xs font-medium uppercase text-muted-navy">
                      Vurdering
                    </p>
                    <p className="mt-1 flex items-center gap-1 font-medium text-navy-950">
                      <Star className="h-4 w-4 fill-coral-600 text-coral-600" />
                      {business.avg_rating.toFixed(1)} ({business.total_reviews}{" "}
                      anmeldelser)
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-navy-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-navy-950">{jobs.length}</p>
              <p className="mt-1 text-xs text-muted-navy">Jobber</p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-navy-950">{bids.length}</p>
              <p className="mt-1 text-xs text-muted-navy">Tilbud</p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-navy-950">
                {new Date(profile.created_at).toLocaleDateString("nb-NO")}
              </p>
              <p className="mt-1 text-xs text-muted-navy">Registrert</p>
            </div>
            <div className="rounded-xl border border-navy-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-navy-950">
                {profile.role === "business" && business
                  ? business.total_reviews
                  : "-"}
              </p>
              <p className="mt-1 text-xs text-muted-navy">Anmeldelser</p>
            </div>
          </div>

          {/* Tabs: Jobs / Bids */}
          <Tabs defaultValue="jobs">
            <TabsList>
              <TabsTrigger value="jobs">Jobber ({jobs.length})</TabsTrigger>
              <TabsTrigger value="bids">Tilbud ({bids.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="jobs" className="mt-4">
              {jobs.length === 0 ? (
                <div className="rounded-xl border border-navy-200 bg-white p-8 text-center text-sm text-muted-navy">
                  Ingen jobber funnet
                </div>
              ) : (
                <div className="space-y-2">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between rounded-lg border border-navy-200 bg-white p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-navy-950">
                          {job.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-navy">
                          {job.budget_min != null && job.budget_max != null
                            ? `${formatNOK(job.budget_min)} - ${formatNOK(job.budget_max)}`
                            : "Ikke spesifisert"}
                          {" | "}
                          {new Date(job.created_at).toLocaleDateString("nb-NO")}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "ml-3 shrink-0 text-xs",
                          job.status === "open" && "bg-navy-100 text-navy-600",
                          job.status === "in_progress" &&
                            "bg-coral-100 text-coral-700",
                          job.status === "completed" &&
                            "bg-navy-100 text-navy-700",
                          job.status === "cancelled" && "bg-navy-100 text-muted-navy"
                        )}
                      >
                        {STATUS_LABELS[job.status] || job.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="bids" className="mt-4">
              {bids.length === 0 ? (
                <div className="rounded-xl border border-navy-200 bg-white p-8 text-center text-sm text-muted-navy">
                  Ingen tilbud funnet
                </div>
              ) : (
                <div className="space-y-2">
                  {bids.map((bid) => (
                    <div
                      key={bid.id}
                      className="flex items-center justify-between rounded-lg border border-navy-200 bg-white p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-navy-950">
                          {bid.jobs?.title || `Jobb ${bid.job_id}`}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-navy">
                          {formatNOK(bid.amount)}
                          {" | "}
                          {new Date(bid.created_at).toLocaleDateString("nb-NO")}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "ml-3 shrink-0 text-xs",
                          bid.status === "pending" &&
                            "bg-coral-100 text-coral-700",
                          bid.status === "accepted" &&
                            "bg-navy-100 text-navy-700",
                          bid.status === "rejected" && "bg-red-100 text-red-700"
                        )}
                      >
                        {STATUS_LABELS[bid.status] || bid.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right column - 1/3 */}
        <div className="space-y-6">
          {/* Actions card */}
          <div className="rounded-xl border border-navy-200 bg-white p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-950">
              <Shield className="h-5 w-5 text-muted-navy" />
              Handlinger
            </h3>

            <div className="mt-4 space-y-3">
              {profile.is_suspended ? (
                <Button
                  onClick={handleUnsuspend}
                  disabled={actionLoading}
                  className="w-full bg-navy-600 hover:bg-navy-700 text-white"
                >
                  <CheckCircle className="h-4 w-4" />
                  {actionLoading ? "Behandler..." : "Fjern suspendering"}
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  onClick={() => setShowSuspendDialog(true)}
                  disabled={actionLoading}
                  className="w-full"
                >
                  <Ban className="h-4 w-4" />
                  Suspender bruker
                </Button>
              )}
            </div>

            {/* User info summary */}
            <div className="mt-6 space-y-3 border-t border-navy-200 pt-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-navy" />
                <span className="text-muted-navy">ID:</span>
                <span className="truncate font-mono text-xs text-navy-500">
                  {profile.id}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-navy" />
                <span className="text-muted-navy">Registrert:</span>
                <span className="text-navy-950">
                  {new Date(profile.created_at).toLocaleDateString("nb-NO")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Suspend dialog */}
      <Dialog open={showSuspendDialog} onOpenChange={setShowSuspendDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspender bruker</DialogTitle>
            <DialogDescription>
              Er du sikker pa at du vil suspendere{" "}
              <strong>{profile.full_name || "denne brukeren"}</strong>? Brukeren
              vil ikke kunne logge inn eller bruke plattformen.
            </DialogDescription>
          </DialogHeader>

          <div>
            <label
              htmlFor="suspend-reason"
              className="block text-sm font-medium text-navy-700"
            >
              Grunn for suspendering *
            </label>
            <textarea
              id="suspend-reason"
              rows={3}
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              placeholder="Beskriv grunnen til suspendering..."
              className="mt-1 w-full rounded-lg border border-navy-200 px-3 py-2 text-sm text-navy-950 placeholder:text-muted-navy focus:border-navy-500 focus:outline-none focus:ring-1 focus:ring-navy-500"
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowSuspendDialog(false);
                setSuspendReason("");
              }}
            >
              Avbryt
            </Button>
            <Button
              variant="destructive"
              onClick={handleSuspend}
              disabled={actionLoading || !suspendReason.trim()}
            >
              {actionLoading ? "Behandler..." : "Suspender"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
