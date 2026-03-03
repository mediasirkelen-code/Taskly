"use client";

import { BusinessProfileCard } from "./business-profile-card";
import { RecentActivityList } from "./recent-activity-list";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import {
  LayoutDashboard,
  FileText,
  Gavel,
  MessageSquare,
  Bell,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useRealtimeMessengerOptional } from "@/components/messaging/realtime-messenger-provider";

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

type ActivityItem = {
  id: string;
  consumer_name: string | null;
  consumer_avatar: string | null;
  action: string;
};

export function DashboardSidebar({
  business,
  recentActivity,
  unreadCount = 0,
  unreadMessageCount = 0,
}: {
  business: BusinessProfile;
  recentActivity: ActivityItem[];
  unreadCount?: number;
  unreadMessageCount?: number;
}) {
  const realtime = useRealtimeMessengerOptional();
  const liveUnreadMessages = realtime?.unreadTotal ?? unreadMessageCount;

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/finn-jobber", label: "Finn jobber", icon: FileText },
    { href: "/mine-anbud", label: "Mine anbud", icon: Gavel },
    { href: "/meldinger", label: "Meldinger", icon: MessageSquare, badge: liveUnreadMessages },
    { href: "/varsler", label: "Varsler", icon: Bell, badge: unreadCount },
  ];

  return (
    <aside className="w-full space-y-3 lg:w-72 xl:w-80">
      <BusinessProfileCard business={business} />

      <Card className="p-0">
        <CardContent className="p-2">
          <SidebarNav items={navItems} />
        </CardContent>
      </Card>

      <RecentActivityList items={recentActivity} />
    </aside>
  );
}
