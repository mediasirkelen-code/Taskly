import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CornerFlag } from "@/components/ui/corner-flag";
import { MapPin, Clock, Users, AlertTriangle, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { BookmarkButton } from "./bookmark-button";

export type JobCardData = {
  id: string;
  title: string;
  description: string;
  city: string | null;
  postal_code: string | null;
  budget_min: number | null;
  budget_max: number | null;
  deadline: string | null;
  created_at: string;
  category_name: string;
  category_slug: string;
  consumer_name: string | null;
  consumer_avatar: string | null;
  bid_count: number;
  is_bookmarked?: boolean;
  match_score?: number;
  is_multi_part?: boolean;
  part_count?: number;
};

function getDeadlineBadge(deadline: string | null) {
  if (!deadline) return null;
  const now = new Date();
  const dl = new Date(deadline);
  const daysLeft = Math.ceil(
    (dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysLeft < 0) return { label: "Utløpt", variant: "destructive" as const };
  if (daysLeft === 0) return { label: "Utløper i dag", variant: "destructive" as const };
  if (daysLeft === 1) return { label: "Utløper i morgen", variant: "destructive" as const };
  if (daysLeft <= 3) return { label: `${daysLeft} dager igjen`, variant: "destructive" as const };
  if (daysLeft <= 7) return { label: `${daysLeft} dager igjen`, variant: "outline" as const };
  return null;
}

function formatTimeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Akkurat nå";
  if (diffMins < 60) return `${diffMins} min siden`;
  if (diffHours < 24) return `${diffHours}t siden`;
  if (diffDays === 1) return "I går";
  if (diffDays < 7) return `${diffDays} dager siden`;
  return date.toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
}

function formatBudget(min: number | null, max: number | null) {
  const fmt = (n: number) =>
    n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
  if (min && max) return `${fmt(min)}–${fmt(max)} kr`;
  if (max) return `Inntil ${fmt(max)} kr`;
  if (min) return `Fra ${fmt(min)} kr`;
  return null;
}

export function JobCard({
  job,
  variant = "default",
}: {
  job: JobCardData;
  variant?: "default" | "featured";
}) {
  const deadlineBadge = getDeadlineBadge(job.deadline);
  const budget = formatBudget(job.budget_min, job.budget_max);
  const initials = job.consumer_name
    ? job.consumer_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <Card
      className={cn(
        "group relative p-0 overflow-hidden transition-shadow hover:shadow-md",
        variant === "featured" && "border-navy-600/20"
      )}
    >
      {variant === "featured" && <CornerFlag size="sm" />}
      <CardContent className="p-5">
        {/* Header: Consumer + Bookmark */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={job.consumer_avatar ?? undefined} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="truncate text-sm text-dim">
              {job.consumer_name || "Anonym"}
            </span>
          </div>
          <BookmarkButton
            jobId={job.id}
            initialBookmarked={job.is_bookmarked ?? false}
          />
        </div>

        {/* Title + Description */}
        <Link href={`/finn-jobber/${job.id}`} className="mt-3 block">
          <h3 className="line-clamp-1 font-semibold group-hover:text-navy-600 transition-colors">
            {job.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-dim">
            {job.description}
          </p>
        </Link>

        {/* Budget */}
        {budget && (
          <p className="mt-3 text-lg font-bold text-navy-600">{budget}</p>
        )}

        {/* Badges row */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {job.match_score != null && job.match_score > 0 && (
            <Badge className="bg-navy-100 text-navy-800 dark:bg-navy-950/40 dark:text-navy-300 border-navy-200 dark:border-navy-800 text-xs">
              {Math.round(job.match_score * 100)}% treff
            </Badge>
          )}
          {job.is_multi_part && (
            <Badge className="bg-navy-100 text-navy-800 border-navy-200 text-xs">
              <Layers className="mr-1 h-3 w-3" />
              {job.part_count ?? 0} deler
            </Badge>
          )}
          <Badge variant="secondary" className="text-xs">
            {job.category_name}
          </Badge>
          {job.city && (
            <Badge variant="outline" className="text-xs">
              <MapPin className="mr-1 h-3 w-3" />
              {job.city}
            </Badge>
          )}
          {deadlineBadge && (
            <Badge variant={deadlineBadge.variant} className="text-xs">
              <AlertTriangle className="mr-1 h-3 w-3" />
              {deadlineBadge.label}
            </Badge>
          )}
        </div>

        {/* Footer: Bid count + Time */}
        <div className="mt-3 flex items-center gap-4 text-xs text-dim">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {job.bid_count} anbud
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatTimeAgo(job.created_at)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
