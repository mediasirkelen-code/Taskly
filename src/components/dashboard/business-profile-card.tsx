import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Pencil } from "lucide-react";

type BusinessProfile = {
  company_name: string;
  avatar_url?: string | null;
  avg_rating: number;
  total_reviews: number;
  categories: { name: string }[];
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
        {business.categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {business.categories.map((cat) => (
              <Badge key={cat.name} variant="secondary" className="text-xs">
                {cat.name}
              </Badge>
            ))}
          </div>
        )}
        <Link
          href="/profil"
          className="mt-4 flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <Pencil className="h-3.5 w-3.5" />
          Rediger profil
        </Link>
      </CardContent>
    </Card>
  );
}
