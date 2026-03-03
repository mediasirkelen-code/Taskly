import Link from "next/link";
import { Separator } from "@/components/ui/separator";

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
};

const statusLabel: Record<string, string> = {
  open: "Aktiv",
  in_progress: "I gang",
  completed: "Fullfort",
  cancelled: "Kansellert",
  pending: "Venter",
  accepted: "Akseptert",
  rejected: "Avslatt",
  withdrawn: "Trukket",
};

function formatBudget(min: number | null, max: number | null): string {
  const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
  if (min && max) return `${fmt(min)} - ${fmt(max)} kr`;
  if (max) return `Inntil ${fmt(max)} kr`;
  if (min) return `Fra ${fmt(min)} kr`;
  return "Ikke oppgitt";
}

export function ConversationContextPanel({ job, bid, otherParty }: ContextProps) {
  return (
    <div className="p-4 space-y-5 text-sm">
      {/* Job section */}
      {job && (
        <div className="space-y-2">
          <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
            Jobb
          </h3>
          <p className="font-semibold">{job.title}</p>
          {job.categoryName && (
            <p className="text-muted-foreground">Kategori: {job.categoryName}</p>
          )}
          <p className="text-muted-foreground">
            Status: {statusLabel[job.status] ?? job.status}
          </p>
          <p className="text-muted-foreground">
            Budsjett: {formatBudget(job.budgetMin, job.budgetMax)}
          </p>
          {job.city && (
            <p className="text-muted-foreground">Sted: {job.city}</p>
          )}
          <Link
            href={`/finn-jobber/${job.id}`}
            className="text-xs text-primary hover:underline"
          >
            Se full jobb
          </Link>
        </div>
      )}

      <Separator />

      {/* Bid section */}
      {bid && (
        <>
          <div className="space-y-2">
            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
              Anbud
            </h3>
            <p className="font-semibold">
              {bid.amount.toLocaleString("nb-NO")} kr
            </p>
            {bid.estimatedDays && (
              <p className="text-muted-foreground">
                Estimert: {bid.estimatedDays} dager
              </p>
            )}
            {bid.description && (
              <p className="text-muted-foreground line-clamp-3">
                {bid.description}
              </p>
            )}
            <p className="text-muted-foreground">
              Status: {statusLabel[bid.status] ?? bid.status}
            </p>
          </div>
          <Separator />
        </>
      )}

      {/* Other party section */}
      <div className="space-y-2">
        <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
          {otherParty.isBusiness ? "Bedrift" : "Oppdragsgiver"}
        </h3>
        <p className="font-semibold">{otherParty.name}</p>
        {otherParty.isBusiness && otherParty.rating > 0 && (
          <p className="text-muted-foreground">
            {otherParty.rating.toFixed(1)} ({otherParty.totalReviews} vurderinger)
          </p>
        )}
        {otherParty.isBusiness && otherParty.isVerified && (
          <p className="text-muted-foreground">Verifisert</p>
        )}
        {otherParty.profileUrl && (
          <Link
            href={otherParty.profileUrl}
            className="text-xs text-primary hover:underline"
          >
            Se profil
          </Link>
        )}
      </div>
    </div>
  );
}
