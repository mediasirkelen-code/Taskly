# Consumer Dashboard Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Give consumer users a full dashboard experience — overview stats, job management, bid accept/reject, messaging, and notifications.

**Architecture:** Modify the existing `(dashboard)` route group to be role-aware. The layout detects the user's role and renders the appropriate sidebar (business or consumer). Consumer-only pages (`mine-jobber`) are added to the same route group. The existing business pages (`finn-jobber`, `mine-anbud`) check for business role. This avoids URL conflicts that would occur with separate route groups serving the same paths.

**Tech Stack:** Next.js 16 App Router, Supabase (server components + RLS), React 19, Tailwind CSS, shadcn/ui, Lucide icons

**Design doc:** `docs/plans/2026-03-03-consumer-dashboard-design.md`

---

### Task 1: Consumer Sidebar Component

**Files:**
- Create: `src/components/dashboard/consumer-sidebar.tsx`

**Step 1: Create the consumer sidebar**

```tsx
// src/components/dashboard/consumer-sidebar.tsx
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
```

**Step 2: Commit**

```bash
git add src/components/dashboard/consumer-sidebar.tsx
git commit -m "feat: add consumer sidebar component"
```

---

### Task 2: Make Dashboard Layout Role-Aware

**Files:**
- Modify: `src/app/(dashboard)/layout.tsx`

**Step 1: Update the layout to accept both consumer and business roles**

Replace the current layout that rejects non-business users. The new layout:
1. Fetches profile (same as before)
2. If admin → redirect to `/admin`
3. If business → existing business flow (fetch business data, render `DashboardSidebar`)
4. If consumer → fetch consumer data, render `ConsumerSidebar`
5. All other roles → redirect to `/`

```tsx
// src/app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { ConsumerSidebar } from "@/components/dashboard/consumer-sidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, avatar_url")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/logg-inn");
  if (profile.role === "admin") redirect("/admin");
  if (profile.role !== "business" && profile.role !== "consumer") redirect("/");

  let sidebarContent: React.ReactNode;

  if (profile.role === "business") {
    // --- Business sidebar (existing logic) ---
    const { data: business } = await supabase
      .from("businesses")
      .select("id, company_name, description, city, postal_code, avg_rating, total_reviews")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!business) redirect("/registrer-bedrift");

    const { data: bizCatRows } = await supabase
      .from("business_categories")
      .select("categories(name)")
      .eq("business_id", business.id);

    const categories = (bizCatRows ?? [])
      .map((row) => (row.categories as unknown as { name: string }))
      .filter(Boolean);

    const businessProfile = {
      company_name: business.company_name,
      avatar_url: profile.avatar_url ?? null,
      avg_rating: business.avg_rating,
      total_reviews: business.total_reviews,
      categories,
    };

    const { data: recentBids } = await supabase
      .from("bids")
      .select(`
        id, created_at, status,
        jobs!inner(consumer_id, title, profiles!consumer_id(full_name, avatar_url))
      `)
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(5);

    const recentActivity = ((recentBids ?? []) as Array<{
      id: string; created_at: string; status: string; jobs: unknown;
    }>).map((bid) => {
      const jobs = bid.jobs as {
        consumer_id: string; title: string;
        profiles: { full_name: string | null; avatar_url: string | null };
      };
      return {
        id: bid.id,
        consumer_name: jobs.profiles.full_name,
        consumer_avatar: jobs.profiles.avatar_url,
        action: bid.status === "accepted" ? "Aksepterte anbudet"
          : bid.status === "rejected" ? "Avslo anbudet" : "Sendte anbud",
      };
    });

    sidebarContent = (
      <DashboardSidebar business={businessProfile} recentActivity={recentActivity} />
    );
  } else {
    // --- Consumer sidebar ---
    const { count: jobCount } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("consumer_id", user.id);

    sidebarContent = (
      <ConsumerSidebar
        profile={{
          full_name: profile.full_name,
          avatar_url: profile.avatar_url ?? null,
          job_count: jobCount ?? 0,
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex gap-6 flex-col lg:flex-row">
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Menu className="mr-2 h-4 w-4" />
                Meny
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-4">
              {sidebarContent}
            </SheetContent>
          </Sheet>
        </div>
        <div className="hidden lg:block">{sidebarContent}</div>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/\(dashboard\)/layout.tsx
git commit -m "feat: make dashboard layout role-aware for consumer+business"
```

---

### Task 3: Consumer Dashboard Overview Page

**Files:**
- Modify: `src/app/(dashboard)/dashboard/page.tsx`

**Step 1: Add consumer detection and consumer-specific dashboard content**

The page fetches user profile, checks role, and renders different content. For consumer: stats (active jobs, new bids, completed jobs) + list of active jobs. Keep existing business code intact.

```tsx
// src/app/(dashboard)/dashboard/page.tsx
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { JobGrid } from "@/components/jobs/job-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Gavel, FileText, CheckCircle, Clock, ArrowRight, Sparkles,
  Briefcase, MessageSquare, PlusCircle, MapPin,
} from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";

export const metadata = {
  title: "Dashboard — Taskly",
};

export default async function DashboardPage() {
  const supabase = await createDashboardClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/logg-inn");

  if (profile.role === "consumer") {
    return <ConsumerDashboard userId={user.id} />;
  }

  // --- Business dashboard (existing code below, unchanged) ---
  // ... keep all existing business dashboard code ...
}

async function ConsumerDashboard({ userId }: { userId: string }) {
  const supabase = await createDashboardClient();

  // Fetch stats in parallel
  const [activeJobsResult, completedJobsResult, newBidsResult, myJobs] =
    await Promise.all([
      supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .eq("consumer_id", userId)
        .in("status", ["open", "in_progress"]),
      supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .eq("consumer_id", userId)
        .eq("status", "completed"),
      supabase
        .from("bids")
        .select("*, jobs!inner(consumer_id)", { count: "exact", head: true })
        .eq("jobs.consumer_id", userId)
        .eq("status", "pending"),
      supabase
        .from("jobs")
        .select(`
          id, title, status, city, created_at, budget_min, budget_max,
          categories(name),
          bids(count)
        `)
        .eq("consumer_id", userId)
        .in("status", ["open", "in_progress"])
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const activeJobs = (myJobs.data ?? []) as Array<{
    id: string; title: string; status: string; city: string | null;
    created_at: string; budget_min: number | null; budget_max: number | null;
    categories: unknown; bids: unknown;
  }>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Oversikt</h1>
          <p className="text-muted-foreground">Dine oppdrag og anbud</p>
        </div>
        <Button asChild>
          <Link href="/opprett-jobb">
            <PlusCircle className="mr-2 h-4 w-4" />
            Legg ut jobb
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Briefcase} value={activeJobsResult.count ?? 0} label="Aktive jobber" />
        <StatCard icon={Gavel} value={newBidsResult.count ?? 0} label="Nye anbud" />
        <StatCard icon={MessageSquare} value={0} label="Uleste meldinger" />
        <StatCard icon={CheckCircle} value={completedJobsResult.count ?? 0} label="Fullforte" />
      </div>

      {/* Active jobs */}
      {activeJobs.length > 0 ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Aktive jobber</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/mine-jobber">
                Se alle <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {activeJobs.map((job) => {
              const cats = job.categories as unknown as { name: string } | null;
              const bids = job.bids as unknown as { count: number }[];
              const bidCount = bids?.[0]?.count ?? 0;
              return (
                <Link key={job.id} href={`/mine-jobber/${job.id}`}>
                  <Card className="p-0 transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{job.title}</p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          {cats?.name && <Badge variant="secondary" className="text-xs">{cats.name}</Badge>}
                          {job.city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />{job.city}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge variant={job.status === "open" ? "default" : "secondary"}>
                          {job.status === "open" ? "Apen" : "I gang"}
                        </Badge>
                        {bidCount > 0 && (
                          <span className="flex items-center gap-1 text-sm font-medium text-primary">
                            <Gavel className="h-3.5 w-3.5" />
                            {bidCount}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen aktive jobber</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Legg ut en jobb for a fa tilbud fra handverkere.
          </p>
          <Button asChild className="mt-4">
            <Link href="/opprett-jobb">Legg ut jobb</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
```

Note: The existing business dashboard code stays in the same file, inside the main `DashboardPage` function. The consumer branch calls the `ConsumerDashboard` server component. The business branch keeps all existing code below the consumer check.

**Step 2: Commit**

```bash
git add src/app/\(dashboard\)/dashboard/page.tsx
git commit -m "feat: add consumer dashboard overview with stats and active jobs"
```

---

### Task 4: Server Actions for Bid Management

**Files:**
- Modify: `src/lib/actions/bids.ts` (add `acceptBid` and `rejectBid`)
- Create: `src/lib/actions/consumer-jobs.ts` (add `updateJobStatus`)

**Step 1: Add acceptBid and rejectBid to bids.ts**

Append to `src/lib/actions/bids.ts`:

```tsx
export async function acceptBid(bidId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Fetch bid with job info
  const { data: bid } = await supabase
    .from("bids")
    .select("id, job_id, status, jobs!inner(consumer_id, status)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const job = bid.jobs as unknown as { consumer_id: string; status: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (bid.status !== "pending") return { error: "Anbudet kan ikke aksepteres" };
  if (job.status !== "open") return { error: "Jobben er ikke lenger apen" };

  // Accept this bid
  const { error: acceptError } = await supabase
    .from("bids")
    .update({ status: "accepted" })
    .eq("id", bidId);

  if (acceptError) return { error: "Kunne ikke akseptere anbudet" };

  // Reject all other pending bids on same job
  await supabase
    .from("bids")
    .update({ status: "rejected" })
    .eq("job_id", bid.job_id)
    .eq("status", "pending")
    .neq("id", bidId);

  // Set job to in_progress
  await supabase
    .from("jobs")
    .update({ status: "in_progress" })
    .eq("id", bid.job_id);

  revalidatePath(`/mine-jobber/${bid.job_id}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rejectBid(bidId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const { data: bid } = await supabase
    .from("bids")
    .select("id, job_id, status, jobs!inner(consumer_id)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const job = bid.jobs as unknown as { consumer_id: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (bid.status !== "pending") return { error: "Anbudet kan ikke avslas" };

  const { error } = await supabase
    .from("bids")
    .update({ status: "rejected" })
    .eq("id", bidId);

  if (error) return { error: "Kunne ikke avsla anbudet" };

  revalidatePath(`/mine-jobber/${bid.job_id}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}
```

**Step 2: Create consumer-jobs.ts**

```tsx
// src/lib/actions/consumer-jobs.ts
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateJobStatus(
  jobId: string,
  newStatus: "completed" | "cancelled"
) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership
  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Jobb ikke funnet" };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };

  // Validate status transition
  const validTransitions: Record<string, string[]> = {
    open: ["cancelled"],
    in_progress: ["completed", "cancelled"],
  };

  if (!validTransitions[job.status]?.includes(newStatus)) {
    return { error: "Ugyldig statusendring" };
  }

  const { error } = await supabase
    .from("jobs")
    .update({ status: newStatus })
    .eq("id", jobId);

  if (error) return { error: "Kunne ikke oppdatere status" };

  revalidatePath(`/mine-jobber/${jobId}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}
```

**Step 3: Commit**

```bash
git add src/lib/actions/bids.ts src/lib/actions/consumer-jobs.ts
git commit -m "feat: add acceptBid, rejectBid, and updateJobStatus server actions"
```

---

### Task 5: Mine Jobber List Page

**Files:**
- Create: `src/app/(dashboard)/mine-jobber/page.tsx`
- Create: `src/app/(dashboard)/mine-jobber/tabs.tsx`

**Step 1: Create the status tabs component**

```tsx
// src/app/(dashboard)/mine-jobber/tabs.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TAB_OPTIONS = [
  { value: "alle", label: "Alle" },
  { value: "active", label: "Aktive" },
  { value: "completed", label: "Fullforte" },
  { value: "cancelled", label: "Kansellerte" },
] as const;

export function MineJobberTabs({
  activeStatus,
  counts,
}: {
  activeStatus: string;
  counts: { alle: number; active: number; completed: number; cancelled: number };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "alle") {
      params.delete("status");
    } else {
      params.set("status", value);
    }
    router.push(`/mine-jobber?${params.toString()}`);
  };

  return (
    <div className="flex gap-1 rounded-lg bg-muted p-1">
      {TAB_OPTIONS.map((tab) => {
        const count = counts[tab.value as keyof typeof counts];
        return (
          <button
            key={tab.value}
            onClick={() => handleTabChange(tab.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              activeStatus === tab.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs",
                  activeStatus === tab.value
                    ? "bg-primary/10 text-primary"
                    : "bg-muted-foreground/10"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
```

**Step 2: Create the mine-jobber page**

```tsx
// src/app/(dashboard)/mine-jobber/page.tsx
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Gavel, Briefcase, PlusCircle } from "lucide-react";
import { MineJobberTabs } from "./tabs";

export const metadata = {
  title: "Mine jobber — Taskly",
};

export default async function MineJobberPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const statusFilter = (params.status as string) || "alle";

  const supabase = await createDashboardClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Verify consumer role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "consumer") redirect("/dashboard");

  // Build query
  let query = supabase
    .from("jobs")
    .select(`
      id, title, description, status, city, postal_code,
      budget_min, budget_max, deadline, created_at,
      categories(name, slug),
      bids(count)
    `)
    .eq("consumer_id", user.id)
    .order("created_at", { ascending: false });

  // Status filter
  if (statusFilter === "active") {
    query = query.in("status", ["open", "in_progress"]);
  } else if (statusFilter === "completed") {
    query = query.eq("status", "completed");
  } else if (statusFilter === "cancelled") {
    query = query.eq("status", "cancelled");
  }

  const { data: jobs } = await query;

  // Count by status for tabs
  const { data: allJobs } = await supabase
    .from("jobs")
    .select("status")
    .eq("consumer_id", user.id);

  const jobsList = (allJobs ?? []) as Array<{ status: string }>;
  const counts = {
    alle: jobsList.length,
    active: jobsList.filter((j) => j.status === "open" || j.status === "in_progress").length,
    completed: jobsList.filter((j) => j.status === "completed").length,
    cancelled: jobsList.filter((j) => j.status === "cancelled").length,
  };

  function formatTimeAgo(dateStr: string) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "I dag";
    if (diffDays === 1) return "I gar";
    if (diffDays < 7) return `${diffDays} dager siden`;
    return date.toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
  }

  const statusLabel: Record<string, string> = {
    open: "Apen",
    in_progress: "I gang",
    completed: "Fullfort",
    cancelled: "Kansellert",
    draft: "Utkast",
  };

  const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    open: "default",
    in_progress: "secondary",
    completed: "outline",
    cancelled: "destructive",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mine jobber</h1>
          <p className="text-sm text-muted-foreground">
            Oversikt over alle dine oppdrag
          </p>
        </div>
        <Button asChild>
          <Link href="/opprett-jobb">
            <PlusCircle className="mr-2 h-4 w-4" />
            Ny jobb
          </Link>
        </Button>
      </div>

      <MineJobberTabs activeStatus={statusFilter} counts={counts} />

      {jobs && jobs.length > 0 ? (
        <div className="space-y-3">
          {(jobs as Array<{
            id: string; title: string; description: string; status: string;
            city: string | null; postal_code: string | null;
            budget_min: number | null; budget_max: number | null;
            deadline: string | null; created_at: string;
            categories: unknown; bids: unknown;
          }>).map((job) => {
            const cats = job.categories as unknown as { name: string; slug: string } | null;
            const bids = job.bids as unknown as { count: number }[];
            const bidCount = bids?.[0]?.count ?? 0;

            return (
              <Link key={job.id} href={`/mine-jobber/${job.id}`}>
                <Card className="p-0 transition-shadow hover:shadow-md">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold hover:text-primary transition-colors">
                          {job.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {cats?.name && (
                            <Badge variant="secondary" className="text-xs">{cats.name}</Badge>
                          )}
                          {job.city && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />{job.city}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(job.created_at)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                        <Badge variant={statusVariant[job.status] ?? "secondary"}>
                          {statusLabel[job.status] ?? job.status}
                        </Badge>
                        {bidCount > 0 && (
                          <span className="flex items-center gap-1 text-sm font-medium text-primary">
                            <Gavel className="h-3.5 w-3.5" />
                            {bidCount} anbud
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen jobber</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {statusFilter !== "alle"
              ? "Ingen jobber med denne statusen."
              : "Du har ikke lagt ut noen jobber ennå."}
          </p>
          <Button asChild className="mt-4">
            <Link href="/opprett-jobb">Legg ut din forste jobb</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/\(dashboard\)/mine-jobber/page.tsx src/app/\(dashboard\)/mine-jobber/tabs.tsx
git commit -m "feat: add mine-jobber page with status tabs and job list"
```

---

### Task 6: Mine Jobber Detail Page with Bid Management

**Files:**
- Create: `src/app/(dashboard)/mine-jobber/[id]/page.tsx`
- Create: `src/app/(dashboard)/mine-jobber/[id]/bid-actions.tsx` (client component for accept/reject buttons)
- Create: `src/app/(dashboard)/mine-jobber/[id]/job-status-actions.tsx` (client component for status changes)

**Step 1: Create bid action buttons (client component)**

```tsx
// src/app/(dashboard)/mine-jobber/[id]/bid-actions.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { acceptBid, rejectBid } from "@/lib/actions/bids";
import { Check, X, Loader2 } from "lucide-react";

export function BidActions({ bidId, status }: { bidId: string; status: string }) {
  const [loading, setLoading] = useState<string | null>(null);

  if (status !== "pending") return null;

  async function handleAccept() {
    setLoading("accept");
    const result = await acceptBid(bidId);
    if (result.error) alert(result.error);
    setLoading(null);
  }

  async function handleReject() {
    setLoading("reject");
    const result = await rejectBid(bidId);
    if (result.error) alert(result.error);
    setLoading(null);
  }

  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={handleAccept} disabled={loading !== null}>
        {loading === "accept" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
        Aksepter
      </Button>
      <Button size="sm" variant="outline" onClick={handleReject} disabled={loading !== null}>
        {loading === "reject" ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <X className="mr-1 h-3.5 w-3.5" />}
        Avsl&aring;
      </Button>
    </div>
  );
}
```

**Step 2: Create job status action buttons (client component)**

```tsx
// src/app/(dashboard)/mine-jobber/[id]/job-status-actions.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updateJobStatus } from "@/lib/actions/consumer-jobs";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export function JobStatusActions({ jobId, status }: { jobId: string; status: string }) {
  const [loading, setLoading] = useState(false);

  if (status === "completed" || status === "cancelled") return null;

  async function handleComplete() {
    if (!confirm("Er du sikker pa at jobben er fullfort?")) return;
    setLoading(true);
    const result = await updateJobStatus(jobId, "completed");
    if (result.error) alert(result.error);
    setLoading(false);
  }

  async function handleCancel() {
    if (!confirm("Er du sikker pa at du vil kansellere denne jobben?")) return;
    setLoading(true);
    const result = await updateJobStatus(jobId, "cancelled");
    if (result.error) alert(result.error);
    setLoading(false);
  }

  return (
    <div className="flex gap-2">
      {status === "in_progress" && (
        <Button onClick={handleComplete} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
          Merk som fullfort
        </Button>
      )}
      <Button variant="outline" onClick={handleCancel} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
        Kanseller
      </Button>
    </div>
  );
}
```

**Step 3: Create the job detail page**

```tsx
// src/app/(dashboard)/mine-jobber/[id]/page.tsx
import { notFound, redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BidStatusBadge } from "@/components/jobs/bid-status-badge";
import { MapPin, Calendar, Clock, Gavel, ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { BidActions } from "./bid-actions";
import { JobStatusActions } from "./job-status-actions";
import type { BidStatus } from "@/types/database";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createDashboardClient();
  const { data: job } = await supabase.from("jobs").select("title").eq("id", id).single();
  return { title: job ? `${job.title} — Taskly` : "Jobb — Taskly" };
}

export default async function MineJobberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createDashboardClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch job — verify ownership
  const { data: job } = await supabase
    .from("jobs")
    .select(`
      id, title, description, city, postal_code, address,
      budget_min, budget_max, deadline, status, created_at,
      consumer_id, category_id,
      categories(name, slug)
    `)
    .eq("id", id)
    .single();

  if (!job) notFound();
  if (job.consumer_id !== user.id) redirect("/mine-jobber");

  // Fetch bids with business info
  const { data: bids } = await supabase
    .from("bids")
    .select(`
      id, amount, description, estimated_days, status, created_at,
      businesses!inner(id, company_name, avg_rating, total_reviews,
        profiles!businesses_profile_id_fkey(full_name, avatar_url)
      )
    `)
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  const categories = job.categories as unknown as { name: string; slug: string } | null;

  const statusLabel: Record<string, string> = {
    open: "Apen", in_progress: "I gang", completed: "Fullfort",
    cancelled: "Kansellert", draft: "Utkast",
  };

  const formatBudget = (min: number | null, max: number | null) => {
    const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
    if (min && max) return `${fmt(min)}–${fmt(max)} kr`;
    if (max) return `Inntil ${fmt(max)} kr`;
    if (min) return `Fra ${fmt(min)} kr`;
    return "Ikke oppgitt";
  };

  return (
    <div className="space-y-6">
      <Link
        href="/mine-jobber"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til mine jobber
      </Link>

      {/* Job header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Badge variant="outline">{statusLabel[job.status] ?? job.status}</Badge>
            {categories?.name && <Badge variant="secondary">{categories.name}</Badge>}
            {job.city && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />{job.city}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(job.created_at).toLocaleDateString("nb-NO", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </span>
          </div>
        </div>
        <JobStatusActions jobId={job.id} status={job.status} />
      </div>

      {/* Description + budget */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-0">
            <CardContent className="p-5 space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Beskrivelse</h2>
                <p className="mt-2 whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {job.description}
                </p>
              </div>
              <Separator />
              <div className="flex flex-wrap gap-6 text-sm">
                <div>
                  <p className="text-muted-foreground">Budsjett</p>
                  <p className="font-semibold">{formatBudget(job.budget_min, job.budget_max)}</p>
                </div>
                {job.deadline && (
                  <div>
                    <p className="text-muted-foreground">Frist</p>
                    <p className="font-semibold">
                      {new Date(job.deadline).toLocaleDateString("nb-NO", {
                        day: "numeric", month: "long",
                      })}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bid summary sidebar */}
        <div>
          <Card className="p-0">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Gavel className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">{(bids ?? []).length} anbud</h2>
              </div>
              {(bids ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Ingen anbud mottatt enna. Handverkere kan se jobben din og sende tilbud.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Se anbud nedenfor og velg den handverkeren du onsker.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bids list */}
      {bids && bids.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Mottatte anbud</h2>
          <div className="space-y-3">
            {(bids as Array<{
              id: string; amount: number; description: string | null;
              estimated_days: number | null; status: string; created_at: string;
              businesses: unknown;
            }>).map((bid) => {
              const biz = bid.businesses as unknown as {
                id: string; company_name: string; avg_rating: number; total_reviews: number;
                profiles: { full_name: string | null; avatar_url: string | null };
              };
              const initials = biz.company_name
                .split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

              return (
                <Card
                  key={bid.id}
                  className={`p-0 transition-shadow hover:shadow-md ${
                    bid.status === "accepted" ? "ring-2 ring-primary" : ""
                  }`}
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-3 min-w-0 flex-1">
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarImage src={biz.profiles?.avatar_url ?? undefined} />
                          <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-semibold">{biz.company_name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {biz.avg_rating > 0 && (
                              <span className="flex items-center gap-0.5">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {biz.avg_rating.toFixed(1)} ({biz.total_reviews})
                              </span>
                            )}
                          </div>
                          {bid.description && (
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                              {bid.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <p className="text-xl font-bold text-primary">
                          {Number(bid.amount).toLocaleString("nb-NO")} kr
                        </p>
                        {bid.estimated_days && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {bid.estimated_days} dager
                          </span>
                        )}
                        <BidStatusBadge status={bid.status as BidStatus} />
                        <BidActions bidId={bid.id} status={bid.status} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
```

**Step 4: Commit**

```bash
git add src/app/\(dashboard\)/mine-jobber/\[id\]/
git commit -m "feat: add mine-jobber detail page with bid management"
```

---

### Task 7: Consumer Shared Pages (Meldinger, Profil, Varsler)

These already exist in `(dashboard)/` and will now work for consumers since the layout accepts both roles. No new files needed — the existing `/meldinger`, `/profil`, and `/varsler` pages render for both roles.

**Step 1: Verify the existing meldinger page works for consumers**

The messaging page at `src/app/(dashboard)/meldinger/page.tsx` uses `getConversations()` which fetches conversations where the user is either the consumer or business party. This already works for consumers via RLS.

**Step 2: Update middleware to protect /mine-jobber**

The route `/mine-jobber` needs to be in the protected routes list.

In `src/lib/supabase/middleware.ts`, add `"/mine-jobber"` to the `protectedRoutes` array (it may already be there from earlier changes — verify and add if missing).

**Step 3: Commit**

```bash
git add src/lib/supabase/middleware.ts
git commit -m "feat: add /mine-jobber to protected routes"
```

---

### Task 8: Build, Test, Deploy

**Step 1: Build**

```bash
npx next build
```

Expected: Clean build, no errors.

**Step 2: Manual test flow**

1. Log in as consumer (william@taskly.no)
2. Verify `/dashboard` shows consumer overview with stats
3. Verify `/mine-jobber` shows job list with status tabs
4. If jobs exist, click a job to see `/mine-jobber/[id]` with bid list
5. Verify sidebar shows consumer navigation
6. Verify `/meldinger`, `/profil`, `/varsler` are accessible

**Step 3: Deploy**

```bash
npx netlify deploy --prod
```

**Step 4: Commit all remaining changes**

```bash
git add -A
git commit -m "feat: consumer dashboard with job management and bid actions"
```
