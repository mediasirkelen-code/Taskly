import Link from "next/link";
import { Briefcase, MapPin, Calendar, Star, ShieldCheck, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { InlineBidForm } from "./inline-bid-form";

type ContextProps = {
  job: {
    id: string;
    title: string;
    description: string | null;
    city: string | null;
    budgetMin: number | null;
    budgetMax: number | null;
    status: string;
    categoryName: string | null;
  } | null;
  bid: {
    amount: number;
    estimatedDays: number | null;
    description: string | null;
    status: string;
  } | null;
  otherParty: {
    name: string;
    avatar: string | null;
    isBusiness: boolean;
    rating: number;
    totalReviews: number;
    isVerified: boolean;
    profileUrl: string | null;
  };
  conversationId?: string;
  jobId?: string;
  isBusiness?: boolean;
};

const statusLabel: Record<string, string> = {
  open: "Aktiv",
  in_progress: "I gang",
  completed: "Fullført",
  cancelled: "Kansellert",
  pending: "Venter",
  accepted: "Akseptert",
  rejected: "Avslått",
  withdrawn: "Trukket",
};

const statusColors: Record<string, string> = {
  open: "bg-slate-100 text-slate-800",
  in_progress: "bg-amber-100 text-amber-800",
  completed: "bg-muted text-foreground",
  cancelled: "bg-red-100 text-red-800",
  accepted: "bg-slate-100 text-slate-800",
  rejected: "bg-red-100 text-red-800",
  pending: "bg-amber-100 text-amber-800",
  withdrawn: "bg-muted text-muted-foreground",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusColors[status] ?? "bg-muted text-muted-foreground"
      )}
    >
      {statusLabel[status] ?? status}
    </span>
  );
}

function formatBudget(min: number | null, max: number | null): string {
  const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
  if (min && max) return `${fmt(min)} – ${fmt(max)} kr`;
  if (max) return `Inntil ${fmt(max)} kr`;
  if (min) return `Fra ${fmt(min)} kr`;
  return "Ikke oppgitt";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

export function ConversationContextPanel({ job, bid, otherParty, conversationId, jobId, isBusiness }: ContextProps) {
  return (
    <div className="space-y-3 p-4">
      {/* Job card */}
      {job && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Briefcase className="h-3.5 w-3.5" />
              Jobb
            </h3>
            <StatusBadge status={job.status} />
          </div>
          <p className="font-semibold text-sm">{job.title}</p>
          {job.categoryName && (
            <span className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
              {job.categoryName}
            </span>
          )}
          <p className="text-sm font-bold">
            {formatBudget(job.budgetMin, job.budgetMax)}
          </p>
          {job.city && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {job.city}
            </p>
          )}
          <Link
            href={`/finn-jobber/${job.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Se full jobb
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* Bid card */}
      {bid ? (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Anbud
            </h3>
            <StatusBadge status={bid.status} />
          </div>
          <p className="text-lg font-bold">
            {bid.amount.toLocaleString("nb-NO")} kr
          </p>
          {bid.estimatedDays && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              Estimert: {bid.estimatedDays} dager
            </p>
          )}
          {bid.description && (
            <p className="text-sm text-muted-foreground line-clamp-3">
              {bid.description}
            </p>
          )}
        </div>
      ) : isBusiness && conversationId && jobId && job?.status === "open" ? (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Anbud
          </h3>
          <InlineBidForm conversationId={conversationId} jobId={jobId} />
        </div>
      ) : null}

      {/* Profile card */}
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {otherParty.isBusiness ? "Bedrift" : "Oppdragsgiver"}
        </h3>
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={otherParty.avatar ?? undefined} alt={otherParty.name} />
            <AvatarFallback>{getInitials(otherParty.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm">{otherParty.name}</p>
            {otherParty.isBusiness && otherParty.rating > 0 && (
              <div className="flex items-center gap-1 mt-0.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3 w-3",
                        i < Math.round(otherParty.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  ({otherParty.totalReviews})
                </span>
              </div>
            )}
          </div>
        </div>
        {otherParty.isBusiness && otherParty.isVerified && (
          <div className="flex items-center gap-1.5 text-sm text-slate-700">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-medium">Verifisert</span>
          </div>
        )}
        {otherParty.profileUrl && (
          <Link
            href={otherParty.profileUrl}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Vis profil
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      {/* Status timeline */}
      {job && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Status
          </h3>
          <StatusTimeline status={job.status} />
        </div>
      )}
    </div>
  );
}

const TIMELINE_STEPS = [
  { key: "open", label: "Jobb opprettet" },
  { key: "in_progress", label: "I gang" },
  { key: "completed", label: "Fullført" },
];

const STATUS_ORDER: Record<string, number> = {
  open: 0,
  in_progress: 1,
  completed: 2,
  cancelled: -1,
};

function StatusTimeline({ status }: { status: string }) {
  const currentStep = STATUS_ORDER[status] ?? -1;
  const isCancelled = status === "cancelled";

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
          <div className="h-2 w-2 rounded-full bg-red-500" />
        </div>
        <span className="text-sm font-medium text-red-700">Kansellert</span>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {TIMELINE_STEPS.map((step, i) => {
        const stepIdx = i;
        const isCompleted = stepIdx <= currentStep;
        const isActive = stepIdx === currentStep;
        const isLast = i === TIMELINE_STEPS.length - 1;

        return (
          <div key={step.key} className="flex items-stretch gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border-2",
                  isActive
                    ? "border-primary bg-primary"
                    : isCompleted
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/30 bg-background"
                )}
              >
                {isCompleted && (
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "w-0.5 flex-1 min-h-5",
                    stepIdx < currentStep
                      ? "bg-primary"
                      : "bg-muted-foreground/20"
                  )}
                />
              )}
            </div>
            <div className="pb-4">
              <p
                className={cn(
                  "text-sm leading-5",
                  isActive
                    ? "font-semibold text-foreground"
                    : isCompleted
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                )}
              >
                {step.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
