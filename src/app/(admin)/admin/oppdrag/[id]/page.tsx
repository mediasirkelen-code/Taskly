"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Clock,
  DollarSign,
  FolderOpen,
  MapPin,
  User,
} from "lucide-react";
import { cn, formatNOK } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AdminModerationActions } from "@/components/admin/admin-moderation-actions";

interface JobProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface BidBusiness {
  company_name: string;
  profile_id: string;
  profiles: { full_name: string | null; avatar_url: string | null } | null;
}

interface Bid {
  id: string;
  business_id: string;
  amount: number;
  status: string;
  estimated_days: number | null;
  created_at: string;
  businesses: BidBusiness | null;
}

interface Job {
  id: string;
  title: string;
  description: string | null;
  status: string;
  budget_min: number | null;
  budget_max: number | null;
  city: string | null;
  deadline: string | null;
  category_id: string | null;
  category_name: string | null;
  moderation_status: string;
  moderation_note: string | null;
  moderated_at: string | null;
  created_at: string;
  consumer_id: string;
  profiles: JobProfile | null;
}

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

const BID_STATUS_LABELS: Record<string, string> = {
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

export default function OppdragDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/jobs/${id}`);
      const data = await res.json();
      if (res.ok) {
        setJob(data.job);
        setBids(data.bids);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="py-24 text-center text-muted-navy">Oppdrag ikke funnet</div>
    );
  }

  function formatBudget(min: number | null, max: number | null): string {
    if (min != null && max != null) {
      return `${formatNOK(min)} - ${formatNOK(max)}`;
    }
    if (min != null) return formatNOK(min);
    if (max != null) return formatNOK(max);
    return "Ikke spesifisert";
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => router.push("/admin/oppdrag")}
        className="flex items-center gap-1 text-sm text-muted-navy hover:text-navy-950 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til oppdrag
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column - 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Job details card */}
          <Card className="border-navy-200">
            <CardHeader>
              <CardTitle className="text-xl text-navy-950">{job.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status + Moderation badges */}
              <div className="flex flex-wrap gap-2">
                <Badge
                  className={cn(
                    "text-xs",
                    job.status === "open" && "bg-navy-100 text-navy-600",
                    job.status === "in_progress" && "bg-coral-100 text-coral-700",
                    job.status === "completed" && "bg-navy-100 text-navy-700",
                    job.status === "cancelled" && "bg-navy-100 text-muted-navy"
                  )}
                >
                  {STATUS_LABELS[job.status] || job.status}
                </Badge>
                <Badge
                  className={cn(
                    "text-xs",
                    job.moderation_status === "approved" && "bg-navy-100 text-navy-700",
                    job.moderation_status === "pending" && "bg-coral-100 text-coral-700",
                    job.moderation_status === "rejected" && "bg-red-100 text-red-700",
                    job.moderation_status === "flagged" && "bg-orange-100 text-orange-700"
                  )}
                >
                  {MODERATION_LABELS[job.moderation_status] || job.moderation_status}
                </Badge>
              </div>

              {/* Description */}
              {job.description && (
                <div className="prose prose-sm max-w-none text-navy-700">
                  <p className="whitespace-pre-wrap">{job.description}</p>
                </div>
              )}

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-4 border-t border-navy-200 pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-navy" />
                  <span className="text-muted-navy">Budsjett:</span>
                  <span className="font-medium text-navy-950">
                    {formatBudget(job.budget_min, job.budget_max)}
                  </span>
                </div>
                {job.category_name && (
                  <div className="flex items-center gap-2 text-sm">
                    <FolderOpen className="h-4 w-4 text-muted-navy" />
                    <span className="text-muted-navy">Kategori:</span>
                    <span className="font-medium text-navy-950">{job.category_name}</span>
                  </div>
                )}
                {job.city && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-navy" />
                    <span className="text-muted-navy">Sted:</span>
                    <span className="font-medium text-navy-950">{job.city}</span>
                  </div>
                )}
                {job.deadline && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-navy" />
                    <span className="text-muted-navy">Frist:</span>
                    <span className="font-medium text-navy-950">
                      {new Date(job.deadline).toLocaleDateString("nb-NO")}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-navy" />
                  <span className="text-muted-navy">Opprettet:</span>
                  <span className="font-medium text-navy-950">
                    {new Date(job.created_at).toLocaleDateString("nb-NO")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bids card */}
          <Card className="border-navy-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-navy-950">
                <Briefcase className="h-5 w-5 text-navy-600" />
                Tilbud ({bids.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bids.length === 0 ? (
                <p className="text-center text-sm text-muted-navy py-4">
                  Ingen tilbud enna
                </p>
              ) : (
                <div className="space-y-3">
                  {bids.map((bid) => (
                    <div
                      key={bid.id}
                      className="flex items-center justify-between rounded-lg border border-navy-200 p-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-semibold text-purple-700">
                          {getInitials(
                            bid.businesses?.profiles?.full_name ||
                              bid.businesses?.company_name ||
                              null
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-navy-950">
                            {bid.businesses?.company_name || "Ukjent bedrift"}
                          </p>
                          <p className="truncate text-xs text-muted-navy">
                            {formatNOK(bid.amount)}
                            {bid.estimated_days != null &&
                              ` · ${bid.estimated_days} dager`}
                          </p>
                        </div>
                      </div>
                      <Badge
                        className={cn(
                          "ml-3 shrink-0 text-xs",
                          bid.status === "pending" && "bg-coral-100 text-coral-700",
                          bid.status === "accepted" && "bg-navy-100 text-navy-700",
                          bid.status === "rejected" && "bg-red-100 text-red-700"
                        )}
                      >
                        {BID_STATUS_LABELS[bid.status] || bid.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column - 1/3 */}
        <div className="space-y-6">
          {/* Consumer card */}
          <Card className="border-navy-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-navy-950">
                <User className="h-5 w-5 text-muted-navy" />
                Oppdragsgiver
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-100 text-lg font-bold text-navy-600">
                  {getInitials(job.profiles?.full_name || null)}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy-950">
                    {job.profiles?.full_name || "Ukjent bruker"}
                  </p>
                  <button
                    onClick={() => router.push(`/admin/brukere/${job.consumer_id}`)}
                    className="text-sm text-navy-600 hover:text-navy-600 hover:underline"
                  >
                    Se brukerprofil
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Moderation card */}
          <Card className="border-navy-200">
            <CardHeader>
              <CardTitle className="text-lg text-navy-950">Moderering</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-navy">Status:</span>
                  <Badge
                    className={cn(
                      "text-xs",
                      job.moderation_status === "approved" && "bg-navy-100 text-navy-700",
                      job.moderation_status === "pending" && "bg-coral-100 text-coral-700",
                      job.moderation_status === "rejected" && "bg-red-100 text-red-700",
                      job.moderation_status === "flagged" && "bg-orange-100 text-orange-700"
                    )}
                  >
                    {MODERATION_LABELS[job.moderation_status] || job.moderation_status}
                  </Badge>
                </div>
                {job.moderation_note && (
                  <div className="rounded-lg bg-navy-50 border border-navy-200 p-3">
                    <p className="text-xs font-medium text-muted-navy mb-1">Merknad</p>
                    <p className="text-sm text-navy-700">{job.moderation_note}</p>
                  </div>
                )}
                {job.moderated_at && (
                  <p className="text-xs text-muted-navy">
                    Moderert {new Date(job.moderated_at).toLocaleDateString("nb-NO")}
                  </p>
                )}
              </div>

              <div className="border-t border-navy-200 pt-4">
                <AdminModerationActions
                  jobId={job.id}
                  currentStatus={job.moderation_status}
                  onModerated={fetchJob}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
