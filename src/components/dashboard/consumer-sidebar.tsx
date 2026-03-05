"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  MessageSquare,
  Bell,
  User,
} from "lucide-react";
import { useRealtimeMessengerOptional } from "@/components/messaging/realtime-messenger-provider";

type ConsumerProfile = {
  full_name: string | null;
  avatar_url: string | null;
  job_count: number;
};

export function ConsumerSidebar({
  profile,
  unreadCount = 0,
  unreadMessageCount = 0,
}: {
  profile: ConsumerProfile;
  unreadCount?: number;
  unreadMessageCount?: number;
}) {
  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const realtime = useRealtimeMessengerOptional();
  const liveUnreadMessages = realtime?.unreadTotal ?? unreadMessageCount;

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Oversikt", icon: LayoutDashboard },
    { href: "/mine-jobber", label: "Mine jobber", icon: Briefcase },
    { href: "/opprett-jobb", label: "Legg ut jobb", icon: PlusCircle },
    { href: "/meldinger", label: "Meldinger", icon: MessageSquare, badge: liveUnreadMessages },
    { href: "/varsler", label: "Varsler", icon: Bell, badge: unreadCount },
    { href: "/profil", label: "Profil", icon: User },
  ];

  return (
    <aside className="w-full space-y-3 lg:w-72 xl:w-80">
      {/* Profile card */}
      <Card className="border-sandstone p-0">
        <CardContent className="p-5">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {profile.full_name || "Bruker"}
              </p>
              <p className="text-xs text-dim">
                {profile.job_count}{" "}
                {profile.job_count === 1 ? "jobb" : "jobber"} lagt ut
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <Card className="border-sandstone p-0">
        <CardContent className="p-2">
          <SidebarNav items={navItems} />
        </CardContent>
      </Card>
    </aside>
  );
}
