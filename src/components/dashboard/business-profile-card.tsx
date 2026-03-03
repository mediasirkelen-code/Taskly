import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { Star, Pencil, Briefcase, Clock, ExternalLink } from "lucide-react";
import { AvailabilityToggle } from "./availability-toggle";
import type { VerificationStatus } from "@/types/database";

type BusinessProfile = {
  company_name: string;
  avatar_url?: string | null;
  avg_rating: number;
  total_reviews: number;
  categories: { name: string }[];
  availability: string;
  slug?: string | null;
  verification_status?: string;
  jobs_completed?: number;
  avg_response_hours?: number;
  completeness?: number;
};

export function BusinessProfileCard({
  business,
}: {
  business: BusinessProfile;
}) {
  const initials = business.company_name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const verificationStatus = (business.verification_status ?? "none") as VerificationStatus;
  const completeness = business.completeness ?? 100;

  return (
    <Card className="p-0">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={business.avatar_url ?? undefined} />
            <AvatarFallback className="text-lg font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{business.company_name}</h3>
            {business.total_reviews > 0 && (
              <div className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>{Number(business.avg_rating).toFixed(1)}</span>
                <span>({business.total_reviews})</span>
              </div>
            )}
          </div>
        </div>

        {/* Verification badge */}
        {verificationStatus !== "none" && (
          <div className="mt-3">
            <VerificationBadge status={verificationStatus} size="sm" />
          </div>
        )}
        {verificationStatus === "none" && (
          <Link
            href="/profil"
            className="mt-3 block rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
          >
            Legg til org.nr. for å bli verifisert
          </Link>
        )}

        {/* Stats mini-row */}
        {(business.jobs_completed !== undefined || business.avg_response_hours !== undefined) && (
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            {business.jobs_completed !== undefined && business.jobs_completed > 0 && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {business.jobs_completed} jobber utført
              </span>
            )}
            {business.avg_response_hours !== undefined && business.avg_response_hours > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Svarer innen {Math.round(business.avg_response_hours)}t
              </span>
            )}
          </div>
        )}

        {/* Profile completeness */}
        {completeness < 100 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Profil {completeness}% komplett</span>
              <Link href="/profil" className="text-primary hover:underline">
                Fullfør
              </Link>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-sand-200">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
        )}

        {business.categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {business.categories.map((cat) => (
              <Badge key={cat.name} variant="secondary" className="text-xs">
                {cat.name}
              </Badge>
            ))}
          </div>
        )}
        <div className="mt-3 -mx-2">
          <AvailabilityToggle currentStatus={business.availability} />
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Link
            href="/profil"
            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Pencil className="h-3.5 w-3.5" />
            Rediger profil
          </Link>
          {business.slug && (
            <Link
              href={`/bedrift/${business.slug}`}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Se offentlig profil
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
