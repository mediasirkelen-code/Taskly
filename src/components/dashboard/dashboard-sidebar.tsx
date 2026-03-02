import Link from "next/link";
import { BusinessProfileCard } from "./business-profile-card";
import { RecentActivityList } from "./recent-activity-list";
import {
  LayoutDashboard,
  FileText,
  Gavel,
  MessageSquare,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type BusinessProfile = {
  company_name: string;
  avatar_url?: string | null;
  avg_rating: number;
  total_reviews: number;
  categories: { name: string }[];
};

type ActivityItem = {
  id: string;
  consumer_name: string | null;
  consumer_avatar: string | null;
  action: string;
};

export function DashboardSidebar({
  business,
  recentActivity,
}: {
  business: BusinessProfile;
  recentActivity: ActivityItem[];
}) {
  return (
    <aside className="w-full space-y-4 lg:w-72 xl:w-80">
      <BusinessProfileCard business={business} />

      <Card className="p-0">
        <CardContent className="p-2">
          <nav className="flex flex-col gap-0.5">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-sand-100 transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              href="/finn-jobber"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-sand-100 transition-colors"
            >
              <FileText className="h-4 w-4" />
              Finn jobber
            </Link>
            <Link
              href="/mine-anbud"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-sand-100 transition-colors"
            >
              <Gavel className="h-4 w-4" />
              Mine anbud
            </Link>
            <Link
              href="/meldinger"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-sand-100 transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              Meldinger
            </Link>
          </nav>
        </CardContent>
      </Card>

      <RecentActivityList items={recentActivity} />
    </aside>
  );
}
