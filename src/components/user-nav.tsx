"use client";

import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/actions/auth";
import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  FileText,
  Gavel,
} from "lucide-react";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export function UserNav({ user, profile }: { user: User; profile: Profile }) {
  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.[0].toUpperCase() ?? "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 outline-none">
        <Avatar className="h-10 w-10">
          <AvatarImage src={profile.avatar_url ?? undefined} />
          <AvatarFallback className="text-sm font-medium">{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="text-sm font-medium">{profile.full_name || "Bruker"}</p>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        {profile.role === "consumer" && (
          <DropdownMenuItem asChild>
            <Link href="/mine-jobber">
              <Briefcase className="mr-2 h-4 w-4" />
              Mine jobber
            </Link>
          </DropdownMenuItem>
        )}
        {profile.role === "business" && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/finn-jobber">
                <FileText className="mr-2 h-4 w-4" />
                Finn jobber
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/mine-anbud">
                <Gavel className="mr-2 h-4 w-4" />
                Mine anbud
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem asChild>
          <Link href="/meldinger">
            <MessageSquare className="mr-2 h-4 w-4" />
            Meldinger
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/varsler">
            <Bell className="mr-2 h-4 w-4" />
            Varsler
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profil">
            <Settings className="mr-2 h-4 w-4" />
            Innstillinger
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={async () => {
            await signOut();
          }}
          className="text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logg ut
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
