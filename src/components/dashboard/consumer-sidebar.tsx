import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  MessageSquare,
  Bell,
  User,
} from "lucide-react";

type ConsumerProfile = {
  full_name: string | null;
  avatar_url: string | null;
  job_count: number;
};

const NAV_LINKS = [
  { href: "/dashboard", label: "Oversikt", icon: LayoutDashboard },
  { href: "/mine-jobber", label: "Mine jobber", icon: Briefcase },
  { href: "/opprett-jobb", label: "Legg ut jobb", icon: PlusCircle },
  { href: "/meldinger", label: "Meldinger", icon: MessageSquare },
  { href: "/varsler", label: "Varsler", icon: Bell },
  { href: "/profil", label: "Profil", icon: User },
];

export function ConsumerSidebar({
  profile,
}: {
  profile: ConsumerProfile;
}) {
  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <aside className="w-full space-y-4 lg:w-72 xl:w-80">
      {/* Profile card */}
      <Card className="p-0">
        <CardContent className="p-5">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">
                {profile.full_name || "Bruker"}
              </p>
              <p className="text-xs text-muted-foreground">
                {profile.job_count} {profile.job_count === 1 ? "jobb" : "jobber"} lagt ut
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <Card className="p-0">
        <CardContent className="p-2">
          <nav className="flex flex-col gap-0.5">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-sand-100 transition-colors"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
        </CardContent>
      </Card>
    </aside>
  );
}
