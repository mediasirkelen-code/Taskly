"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart3, Users, Briefcase, CreditCard, Scale, ShieldCheck,
  ClipboardList, Sparkles, Settings, Bell, ChevronDown,
  Menu, ArrowLeft,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const PRIMARY_NAV = [
  { href: "/admin", label: "Oversikt", icon: BarChart3 },
  { href: "/admin/brukere", label: "Brukere", icon: Users },
  { href: "/admin/oppdrag", label: "Oppdrag", icon: Briefcase },
  { href: "/admin/verifiseringer", label: "Verifiseringer", icon: ShieldCheck, badgeKey: "pendingVerifications" as const },
  { href: "/admin/betalinger", label: "Betalinger", icon: CreditCard },
  { href: "/admin/tvister", label: "Tvister", icon: Scale },
];

const SECONDARY_NAV = [
  { href: "/admin/aktivitetslogg", label: "Aktivitetslogg", icon: ClipboardList },
  { href: "/admin/ai-bruk", label: "AI-bruk", icon: Sparkles },
  { href: "/admin/innstillinger", label: "Innstillinger", icon: Settings },
];

export function AdminTopNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [pendingVerifications, setPendingVerifications] = useState(0);
  const moreRef = useRef<HTMLDivElement>(null);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  // Fetch user name
  useEffect(() => {
    async function fetchUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();
        if (profile?.full_name) setUserName(profile.full_name);
      }
    }
    fetchUser();
  }, []);

  // Fetch pending verification count
  useEffect(() => {
    async function fetchPendingCount() {
      try {
        const res = await fetch("/api/admin/verifications?status=pending");
        if (res.ok) {
          const data = await res.json();
          setPendingVerifications(Array.isArray(data) ? data.length : 0);
        }
      } catch {
        // Silently ignore — badge just won't show
      }
    }
    fetchPendingCount();
  }, [pathname]);

  // Close "Mer" dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    if (moreOpen) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [moreOpen]);

  // Close dropdowns on route change
  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const initials = userName
    ? userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "A";

  const isSecondaryActive = SECONDARY_NAV.some((item) => isActive(item.href));

  return (
    <nav className="sticky top-0 z-40 bg-teal-950">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + nav */}
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 sm:h-8 sm:w-8">
              <span className="text-base font-bold text-white">T</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-semibold tracking-tight text-white">
                Taskly
              </span>
              <span className="ml-1.5 text-xs font-medium text-white/55">
                Admin
              </span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden items-center gap-1 md:flex">
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href);
              const badgeCount =
                "badgeKey" in item && item.badgeKey === "pendingVerifications"
                  ? pendingVerifications
                  : 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-all",
                    active
                      ? "bg-white/12 text-white"
                      : "text-white/55 hover:bg-white/6 hover:text-white/85"
                  )}
                >
                  {item.label}
                  {badgeCount > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta-600 px-1 text-[10px] font-bold text-white">
                      {badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* "Mer" dropdown */}
            <div className="relative" ref={moreRef}>
              <button
                onClick={() => setMoreOpen(!moreOpen)}
                className={cn(
                  "flex items-center gap-1 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-all",
                  isSecondaryActive
                    ? "bg-white/12 text-white"
                    : "text-white/55 hover:bg-white/6 hover:text-white/85"
                )}
              >
                Mer
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    moreOpen && "rotate-180"
                  )}
                />
              </button>

              {moreOpen && (
                <div className="absolute left-0 top-full z-50 mt-1 w-48 rounded-lg border border-white/10 bg-teal-900 py-1 shadow-xl">
                  {SECONDARY_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2.5 px-3 py-2 text-xs transition-colors",
                          active
                            ? "bg-white/10 text-white"
                            : "text-white/60 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: bell + avatar + mobile trigger */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="relative rounded-lg p-2 transition-colors hover:bg-white/6"
          >
            <Bell className="h-4 w-4 text-white/50" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-400" />
          </Link>

          <div className="hidden items-center gap-2 rounded-lg px-2.5 py-1.5 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-terracotta-600 text-[10px] font-bold text-white">
              {initials}
            </div>
            <span className="hidden text-xs font-medium text-white/70 lg:inline">
              {userName?.split(" ")[0] || "Admin"}
            </span>
          </div>

          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                className="rounded-lg p-2 transition-colors hover:bg-white/6 md:hidden"
                aria-label="Apne meny"
              >
                <Menu className="h-5 w-5 text-white/60" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-teal-950 p-0 text-white border-teal-900">
              {/* Mobile nav content */}
              <div className="flex h-14 items-center gap-2.5 border-b border-white/10 px-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                  <span className="text-base font-bold text-white">T</span>
                </div>
                <span className="text-sm font-semibold text-white">Taskly Admin</span>
              </div>

              <nav className="px-3 py-4 space-y-1">
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/40">Hovedmeny</p>
                {PRIMARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  const badgeCount =
                    "badgeKey" in item && item.badgeKey === "pendingVerifications"
                      ? pendingVerifications
                      : 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-white/15 text-white"
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="flex-1">{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta-600 px-1.5 text-[10px] font-bold text-white">
                          {badgeCount}
                        </span>
                      )}
                    </Link>
                  );
                })}

                <p className="px-3 mt-4 mb-2 text-[10px] font-semibold uppercase tracking-wider text-white/40">Verktoy</p>
                {SECONDARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-white/15 text-white"
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-white/10 px-3 py-4">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Tilbake til appen
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
