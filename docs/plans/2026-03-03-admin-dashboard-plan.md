# Admin Dashboard Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a full admin dashboard for Taskly, ported from Mediasirkelen's proven admin, adapted to Taskly's teal/terracotta/sand design system and data model.

**Architecture:** Client-side pages behind an AuthProvider + AdminGate, fetching data from `/api/admin/*` API routes. All API routes use a `requireAdmin()` guard with service-role Supabase client. Mutations are audit-logged.

**Tech Stack:** Next.js 16 App Router, Tailwind CSS 4, shadcn/ui, Supabase (PostgreSQL + Auth), Recharts (charts), Lucide React (icons)

**Reference:** Mediasirkelen admin at `/home/william/Documents/mediasirkelen---oppdragsplattform/mediasirkelen/src/app/(admin)/`

---

### Task 1: Database Migration — Add Admin Columns & Tables

**Files:**
- Create: `supabase/migrations/20260303_admin_dashboard.sql`
- Modify: `src/types/database.ts`

**Context:** Taskly's current schema lacks moderation fields on jobs, suspension fields on profiles, an admin_audit_log table, and a disputes table. These are all required by the admin dashboard.

**Step 1: Create the migration file**

```sql
-- Add moderation fields to jobs
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS moderation_status text DEFAULT 'pending';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS moderation_note text;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS moderated_by uuid REFERENCES profiles(id);
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS moderated_at timestamptz;

-- Add suspension fields to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_suspended boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended_by uuid REFERENCES profiles(id);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspension_reason text;

-- Admin audit log
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  details jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at ON admin_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_entity_type ON admin_audit_log(entity_type);

-- Disputes table
CREATE TABLE IF NOT EXISTS disputes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id uuid REFERENCES jobs(id),
  payment_id uuid REFERENCES payments(id),
  opened_by uuid REFERENCES profiles(id),
  reason text NOT NULL,
  description text,
  status text DEFAULT 'open',
  resolution text,
  resolution_amount numeric,
  resolved_by uuid REFERENCES profiles(id),
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes(status);
CREATE INDEX IF NOT EXISTS idx_disputes_job_id ON disputes(job_id);

-- Index for moderation filtering
CREATE INDEX IF NOT EXISTS idx_jobs_moderation_status ON jobs(moderation_status);
CREATE INDEX IF NOT EXISTS idx_profiles_is_suspended ON profiles(is_suspended);
```

**Step 2: Update TypeScript types**

Add to `src/types/database.ts`:
- `ModerationStatus` type: `"pending" | "approved" | "rejected" | "flagged"`
- Add `moderation_status`, `moderation_note`, `moderated_by`, `moderated_at` to jobs Row/Insert/Update
- Add `is_suspended`, `suspended_at`, `suspended_by`, `suspension_reason` to profiles Row/Insert/Update
- Add `admin_audit_log` table definition
- Add `disputes` table definition

**Step 3: Apply migration to Supabase**

Run the migration SQL in the Supabase SQL editor (dashboard) or via CLI.

**Step 4: Commit**

```bash
git add supabase/migrations/20260303_admin_dashboard.sql src/types/database.ts
git commit -m "feat(admin): add moderation, suspension, audit log, and disputes schema"
```

---

### Task 2: Admin Auth Utility — `requireAdmin()` + `logAdminAction()`

**Files:**
- Create: `src/lib/admin-auth.ts`

**Context:** Every admin API route needs to verify the user is an admin and get a service-role client. Taskly already has `createServiceClient()` in `src/lib/supabase/server.ts` and `createClient()` for the user session. We also need `createAdminClient()` — a Supabase client using the service role key WITHOUT cookies (for use in API routes where we need to bypass RLS).

**Step 1: Create `src/lib/admin-auth.ts`**

```typescript
import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

interface AdminAuthSuccess {
  user: { id: string; email: string };
  profile: { id: string; role: string; full_name: string | null };
  admin: Awaited<ReturnType<typeof createServiceClient>>;
}

interface AdminAuthError {
  error: NextResponse;
}

export async function requireAdmin(): Promise<AdminAuthSuccess | AdminAuthError> {
  const supabase = await createClient();
  if (!supabase) {
    return { error: NextResponse.json({ error: "Ikke konfigurert" }, { status: 500 }) };
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: NextResponse.json({ error: "Ikke autentisert" }, { status: 401 }) };
  }

  const admin = await createServiceClient();

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, role, full_name")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    return { error: NextResponse.json({ error: "Ingen tilgang" }, { status: 403 }) };
  }

  return {
    user: { id: user.id, email: user.email! },
    profile,
    admin,
  };
}

export async function logAdminAction(
  admin: Awaited<ReturnType<typeof createServiceClient>>,
  adminId: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, unknown>
) {
  await admin.from("admin_audit_log").insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    details: details || {},
  });
}
```

**Step 2: Commit**

```bash
git add src/lib/admin-auth.ts
git commit -m "feat(admin): add requireAdmin() guard and audit logging utility"
```

---

### Task 3: Install Recharts

**Step 1: Install recharts**

```bash
npm install recharts
```

**Step 2: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat(admin): add recharts for dashboard charts"
```

---

### Task 4: Shared Admin Components

**Files:**
- Create: `src/components/admin/admin-stat-card.tsx`
- Create: `src/components/admin/admin-data-table.tsx`
- Create: `src/components/admin/admin-pagination.tsx`
- Create: `src/components/admin/admin-moderation-actions.tsx`

**Context:** These are the reusable building blocks used across all admin pages. Port from Mediasirkelen, adapt colors to Taskly palette.

**Step 1: Create `src/components/admin/admin-stat-card.tsx`**

Port the Mediasirkelen `admin-stat-card.tsx` (reference: `/home/william/Documents/mediasirkelen---oppdragsplattform/mediasirkelen/src/components/admin/admin-stat-card.tsx`).

Key adaptations:
- Replace `bg-primary-navy/5` → `bg-teal-700/5`
- Replace `bg-vibrant-purple/8` → `bg-terracotta-600/8`
- Replace `text-primary-navy` → `text-teal-950`
- Replace `text-vibrant-purple` → `text-terracotta-600`
- Keep `danger` variant as-is (red)
- Use Lucide icons (from `lucide-react`) instead of custom icon components

Interface:
```typescript
interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: { value: string; positive: boolean };
  variant?: "teal" | "terracotta" | "danger";
  badge?: string;
  className?: string;
  onClick?: () => void;
}
```

**Step 2: Create `src/components/admin/admin-data-table.tsx`**

Port directly from Mediasirkelen — this component is color-neutral (uses gray borders/backgrounds). No color changes needed.

**Step 3: Create `src/components/admin/admin-pagination.tsx`**

Port from Mediasirkelen — uses the existing Button component from `@/components/ui/button`. Use Lucide `ChevronLeft` and `ChevronRight` icons.

**Step 4: Create `src/components/admin/admin-moderation-actions.tsx`**

Port from Mediasirkelen. Replace `focus:border-vibrant-purple` → `focus:border-teal-600` and `focus:ring-vibrant-purple` → `focus:ring-teal-600`. Use Lucide icons: `CheckCircle`, `AlertTriangle`, `Ban`.

**Step 5: Commit**

```bash
git add src/components/admin/
git commit -m "feat(admin): add shared admin components — stat card, data table, pagination, moderation actions"
```

---

### Task 5: Admin Top Navigation

**Files:**
- Create: `src/components/admin/admin-top-nav.tsx`

**Context:** Sticky top nav with Taskly branding. Port from Mediasirkelen's `admin-top-nav.tsx`. Taskly doesn't have the `MobileDrawer` component, so use the existing `Sheet` component from shadcn/ui for mobile.

Key adaptations:
- Replace `bg-primary-navy` → `bg-teal-950`
- Replace `bg-[#141F43]` (dropdown) → `bg-teal-900`
- Replace `bg-vibrant-purple` (avatar) → `bg-terracotta-600`
- Logo text: "Taskly" + "Admin" label
- PRIMARY_NAV: Oversikt, Brukere, Oppdrag, Betalinger, Tvister
- SECONDARY_NAV (in "Mer" dropdown): Aktivitetslogg, AI-bruk, Innstillinger
- Use Lucide icons for all nav items
- Use `Sheet` from `@/components/ui/sheet` for mobile drawer instead of custom `MobileDrawer`
- Get user profile from Supabase auth (no AuthProvider context needed — fetch in component)

**Step 1: Create the component**

```typescript
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart3, Users, Briefcase, CreditCard, Scale,
  ClipboardList, Sparkles, Settings, Bell, ChevronDown,
  Menu, ArrowLeft,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
```

PRIMARY_NAV:
```typescript
const PRIMARY_NAV = [
  { href: "/admin", label: "Oversikt", icon: BarChart3 },
  { href: "/admin/brukere", label: "Brukere", icon: Users },
  { href: "/admin/oppdrag", label: "Oppdrag", icon: Briefcase },
  { href: "/admin/betalinger", label: "Betalinger", icon: CreditCard },
  { href: "/admin/tvister", label: "Tvister", icon: Scale },
];

const SECONDARY_NAV = [
  { href: "/admin/aktivitetslogg", label: "Aktivitetslogg", icon: ClipboardList },
  { href: "/admin/ai-bruk", label: "AI-bruk", icon: Sparkles },
  { href: "/admin/innstillinger", label: "Innstillinger", icon: Settings },
];
```

Fetch user profile with `useEffect` + Supabase browser client to get `full_name` for the avatar initials.

**Step 2: Commit**

```bash
git add src/components/admin/admin-top-nav.tsx
git commit -m "feat(admin): add teal-themed admin top navigation with mobile drawer"
```

---

### Task 6: Admin Layout + Auth Gate

**Files:**
- Create: `src/app/(admin)/layout.tsx`

**Context:** This layout wraps all admin pages. It checks if the user is an admin (via Supabase browser client) and shows the top nav. Port from Mediasirkelen's layout but without the separate `AuthProvider` context — just use direct Supabase calls.

**Step 1: Create the layout**

```typescript
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AdminTopNav } from "@/components/admin/admin-top-nav";

function AdminGate({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function checkAdmin() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/logg-inn");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      setIsAdmin(true);
      setLoading(false);
    }
    checkAdmin();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand-50">
        <div className="space-y-4 text-center">
          <div className="mx-auto h-8 w-48 animate-pulse rounded bg-sand-200" />
          <div className="mx-auto h-4 w-32 animate-pulse rounded bg-sand-200" />
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-sand-50">
      <AdminTopNav />
      <main>
        <div className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
```

**Step 2: Verify it renders** — navigate to `/admin` in browser (as admin user).

**Step 3: Commit**

```bash
git add src/app/\(admin\)/layout.tsx
git commit -m "feat(admin): add admin layout with auth gate and teal theme"
```

---

### Task 7: Admin Dashboard Stats API Route

**Files:**
- Create: `src/app/api/admin/stats/route.ts`

**Context:** The dashboard overview page needs KPIs, projections, recent users, and recent audit entries. Port from Mediasirkelen's `/api/admin/stats/route.ts` but adapted to Taskly's schema.

Key differences from Mediasirkelen:
- Taskly has `consumer` and `business` roles (not `freelancer` and `company`)
- Taskly has `bids` table (not `proposals`)
- No `contracts` table — skip that KPI
- Taskly jobs have `budget_min`/`budget_max` (not single `budget`)
- Payments table has `payer_id`/`payee_id` (not `company_id`/`freelancer_id`)
- Use `bid_id` reference for payment joins

**Step 1: Create the route**

Queries to run in parallel:
1. `profiles` count (total)
2. `profiles` count where role = 'consumer'
3. `profiles` count where role = 'business'
4. `jobs` count where status = 'open'
5. `payments` count (total)
6. Recent 5 profiles (ordered by created_at DESC)
7. Recent 10 audit log entries (join with profiles for admin name)

Revenue projection:
- Open jobs budget: sum of `budget_max` for open jobs × 12% (platform commission)
- Payments in last 7 days: sum of `platform_fee` where status = 'completed'
- Escrow pending: sum of `platform_fee` where status = 'pending'

Return JSON matching: `{ stats, projection, recentUsers, recentAudit }`

**Step 2: Commit**

```bash
git add src/app/api/admin/stats/route.ts
git commit -m "feat(admin): add dashboard stats API route"
```

---

### Task 8: Admin Dashboard Overview Page

**Files:**
- Create: `src/app/(admin)/admin/page.tsx`

**Context:** The main admin dashboard. Port from Mediasirkelen's overview page. Uses `AdminStatCard`, Recharts `BarChart`, and inline tables.

Key components on the page:
1. Welcome greeting (time-of-day based)
2. 4 KPI stat cards in a grid
3. Revenue projection card (3-column)
4. Revenue chart (Recharts BarChart, 7-day, teal bars) — 2/3 width
5. Moderation sidebar (counts) + AI section — 1/3 width
6. Recent registrations table — 3/5 width
7. Activity feed — 2/5 width

Adaptations from Mediasirkelen:
- Use Lucide icons (`Users`, `Briefcase`, `CreditCard`, `Scale`)
- Use teal-950 for primary values, terracotta for accent values
- Chart bars: `fill="#0D6B6E"` (teal-700) + `fill="#2CC5CA"` (teal-400)
- Card borders: `border-teal-900/6`
- `formatNOK()` helper: format numbers as Norwegian kroner

**Step 1: Add `formatNOK` utility**

Add to `src/lib/utils.ts`:
```typescript
export function formatNOK(amount: number): string {
  return new Intl.NumberFormat("nb-NO", {
    style: "currency",
    currency: "NOK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100); // Taskly stores amounts in ore
}
```

Check if Taskly stores amounts in ore or kroner first — if already in kroner, skip the `/100`.

**Step 2: Create the overview page**

Port the full page from Mediasirkelen. All data fetched client-side with `fetch("/api/admin/stats")` in a `useEffect`.

**Step 3: Verify** — check dashboard renders with loading skeletons, then with data.

**Step 4: Commit**

```bash
git add src/lib/utils.ts src/app/\(admin\)/admin/page.tsx
git commit -m "feat(admin): add dashboard overview page with KPIs, chart, and activity feed"
```

---

### Task 9: Users API Routes

**Files:**
- Create: `src/app/api/admin/users/route.ts`
- Create: `src/app/api/admin/users/[id]/route.ts`

**Context:** Port from Mediasirkelen. The users list route supports pagination, search, role filter, and status filter. The detail route supports GET (profile + jobs + bids) and PATCH (suspend/unsuspend).

**Step 1: Create users list route**

Adapted queries:
- Search on `full_name` (profiles don't have `company_name` — that's on `businesses` table)
- For email search (contains @): use `admin.auth.admin.listUsers()` to find matching user IDs
- Role filter: `consumer`, `business`, `admin`
- Status filter: `is_suspended` = true/false
- Fetch emails for current page's users via `admin.auth.admin.getUserById()` in parallel
- Join with `businesses` table to get `company_name` for business users

**Step 2: Create user detail route**

GET:
- Fetch profile from `profiles`
- Fetch email from `auth.admin.getUserById()`
- Fetch user's jobs (if consumer): `jobs` where `consumer_id` = id
- Fetch business info (if business): join `businesses` where `profile_id` = id
- Fetch user's bids (if business): `bids` where `business_id` = businesses.id

PATCH actions:
- `suspend`: set `is_suspended=true`, `suspended_at`, `suspended_by`, `suspension_reason` + log
- `unsuspend`: clear suspension fields + log
- `change_role`: update `role` + log

**Step 3: Commit**

```bash
git add src/app/api/admin/users/
git commit -m "feat(admin): add users list and detail API routes with suspend/unsuspend"
```

---

### Task 10: Users Management Pages

**Files:**
- Create: `src/app/(admin)/admin/brukere/page.tsx`
- Create: `src/app/(admin)/admin/brukere/[id]/page.tsx`

**Context:** Port from Mediasirkelen. Users list with search + filters + data table. User detail with profile info + action panel.

**Step 1: Create users list page**

Components used: `AdminDataTable`, `AdminPagination`, `Badge` from `@/components/ui/badge`

Filters:
- Search input (debounced 300ms)
- Role tabs: Alle, Forbrukere, Bedrifter, Admin (Taskly uses "consumer"/"business" not "freelancer"/"company")
- Status tabs: Alle, Aktive, Suspendert

Table columns: avatar+name+email | role badge | status badge | registration date

Click row → `/admin/brukere/{id}`

Color adaptations:
- Active filter pill: `bg-teal-700 text-white`
- Role badges: blue for consumer, purple for business, yellow for admin
- Status: green for active, red for suspended

**Step 2: Create user detail page**

Left panel (2/3): profile card, stats, tabs (jobs/bids)
Right panel (1/3): suspend/unsuspend action card

Adaptations:
- No `proposals` — use `bids` instead
- No `contracts` — skip that tab
- Business users: show company info from `businesses` join

**Step 3: Commit**

```bash
git add src/app/\(admin\)/admin/brukere/
git commit -m "feat(admin): add users list and detail pages"
```

---

### Task 11: Jobs API Routes

**Files:**
- Create: `src/app/api/admin/jobs/route.ts`
- Create: `src/app/api/admin/jobs/[id]/route.ts`

**Context:** Port from Mediasirkelen. Jobs list with moderation filter. Job detail with moderation actions.

**Step 1: Create jobs list route**

- Filter by `moderation_status` (pending/approved/rejected/flagged)
- Search on `title` (ilike)
- Join with `profiles` via `consumer_id` to get consumer name
- Pagination with 20 items per page

**Step 2: Create job detail route**

GET:
- Fetch job with consumer profile join
- Fetch bids with business profile join

PATCH (moderation):
- Update `moderation_status`, `moderation_note`, `moderated_by`, `moderated_at`
- Log admin action
- Create notification to job owner (insert into `notifications` table)

**Step 3: Commit**

```bash
git add src/app/api/admin/jobs/
git commit -m "feat(admin): add jobs list and detail API routes with moderation"
```

---

### Task 12: Jobs Management Pages

**Files:**
- Create: `src/app/(admin)/admin/oppdrag/page.tsx`
- Create: `src/app/(admin)/admin/oppdrag/[id]/page.tsx`

**Context:** Port from Mediasirkelen. Same pattern as users pages.

**Step 1: Create jobs list page**

Filters: search + moderation tabs (Alle/Venter/Godkjent/Flagget/Avvist)

Table columns: title+consumer name | budget (format as "X kr – Y kr" using budget_min/budget_max) | status | moderation status | created date

Click row → `/admin/oppdrag/{id}`

**Step 2: Create job detail page**

Left (2/3): job details card (title, description, budget range, category, location), bids card
Right (1/3): consumer card, moderation card with `AdminModerationActions`

**Step 3: Commit**

```bash
git add src/app/\(admin\)/admin/oppdrag/
git commit -m "feat(admin): add jobs list and detail pages with moderation actions"
```

---

### Task 13: Payments API Route + Page

**Files:**
- Create: `src/app/api/admin/payments/route.ts`
- Create: `src/app/(admin)/admin/betalinger/page.tsx`

**Context:** Port from Mediasirkelen. Payments list with period filter and summary cards.

**Step 1: Create payments API route**

- Period filter: week (7d), month (30d), quarter (90d)
- Join payments with jobs (title), profiles for payer and payee names
- Compute aggregates: totalVolume, platformRevenue, avgTransaction, pendingCount
- Pagination with 20 items

Adaptations:
- Taskly payments have `payer_id`/`payee_id` (not `company_id`/`freelancer_id`)
- Status: `pending`/`completed`/`failed`/`refunded` (not `authorized`/`captured`)

**Step 2: Create payments page**

4 summary stat cards + period filter tabs + data table

Table columns: job title | payer name | payee name | amount | platform fee | status | date

**Step 3: Commit**

```bash
git add src/app/api/admin/payments/route.ts src/app/\(admin\)/admin/betalinger/page.tsx
git commit -m "feat(admin): add payments API route and overview page"
```

---

### Task 14: Disputes API Routes + Page

**Files:**
- Create: `src/app/api/admin/disputes/route.ts`
- Create: `src/app/api/admin/disputes/[id]/resolve/route.ts`
- Create: `src/components/admin/dispute-card.tsx`
- Create: `src/app/(admin)/admin/tvister/page.tsx`

**Context:** Port from Mediasirkelen. Disputes list with open/resolved tabs, dispute cards with resolution actions.

**Step 1: Create disputes list API route**

Fetch all disputes with joins:
- `jobs` (title, consumer_id)
- `payments` (amount, platform_fee)
- `profiles` for opener, consumer, business

**Step 2: Create dispute resolve API route**

POST handler:
- Validate resolution type: `released`, `refunded`, `partially_refunded`
- For now, just update the dispute status in DB (skip Stripe operations — those need real Stripe setup)
- Update dispute: `status='resolved'`, `resolved_by`, `resolution`, `resolution_amount`, `resolved_at`
- Log admin action
- Notify both parties

**Step 3: Create dispute card component**

Port from Mediasirkelen's `dispute-card.tsx`. Simplify — Taskly doesn't have the same `DisputeReason` type system or the `formatNOK` currency helper from there. Use Taskly's own.

Adaptations:
- Replace `vibrant-purple` → `teal-700`
- Use Lucide icons
- Use Taskly's `Dialog` component from shadcn/ui

**Step 4: Create disputes page**

Two tabs: "Apne" (count) / "Loste" (count)
Empty state with Scale icon
Map disputes to DisputeCard components

**Step 5: Commit**

```bash
git add src/app/api/admin/disputes/ src/components/admin/dispute-card.tsx src/app/\(admin\)/admin/tvister/page.tsx
git commit -m "feat(admin): add disputes management with resolution actions"
```

---

### Task 15: Audit Log API Route + Page

**Files:**
- Create: `src/app/api/admin/audit-log/route.ts`
- Create: `src/app/(admin)/admin/aktivitetslogg/page.tsx`

**Context:** Port from Mediasirkelen. Chronological feed of admin actions with entity type filter.

**Step 1: Create audit log API route**

- Pagination (30 per page)
- Filter by `entity_type` (user, job, payment, dispute)
- Filter by `admin_id`
- Join with profiles for admin name
- Order by created_at DESC

**Step 2: Create audit log page**

Entity type filter tabs + data table with columns: timestamp, admin name, action, entity type badge, entity ID (truncated), details summary.

Color adaptations: active filter pill uses `bg-teal-700 text-white`

**Step 3: Commit**

```bash
git add src/app/api/admin/audit-log/route.ts src/app/\(admin\)/admin/aktivitetslogg/page.tsx
git commit -m "feat(admin): add audit log API route and page"
```

---

### Task 16: AI Usage Page

**Files:**
- Create: `src/app/(admin)/admin/ai-bruk/page.tsx`

**Context:** Port from Mediasirkelen. Shows embedding queue stats from the `embedding_queue` table. Taskly doesn't have an `ai_usage_log` table like Mediasirkelen, so adapt to show data from `embedding_queue`.

**Step 1: Create the page**

Show:
- 4 stat cards: total embeddings processed, pending, failed, success rate
- Table of recent embedding queue entries
- No cost tracking needed (Taskly doesn't log per-call costs)

Fetch from `/api/admin/stats` or create a simple inline fetch from `embedding_queue` table.

**Step 2: Commit**

```bash
git add src/app/\(admin\)/admin/ai-bruk/page.tsx
git commit -m "feat(admin): add AI usage tracking page"
```

---

### Task 17: Settings Page

**Files:**
- Create: `src/app/(admin)/admin/innstillinger/page.tsx`

**Context:** Port from Mediasirkelen. Platform configuration and admin user management.

**Step 1: Create settings page**

Two cards:
1. Platform configuration (read-only display): commission rate, pricing info
2. Admin users list + promote form (search by email, change role to admin)

Uses existing `/api/admin/users` routes for searching and promoting.

Color adaptations: focus rings use `focus:border-teal-600 focus:ring-teal-600`

**Step 2: Commit**

```bash
git add src/app/\(admin\)/admin/innstillinger/page.tsx
git commit -m "feat(admin): add settings page with platform config and admin management"
```

---

### Task 18: Final Integration Test + Polish

**Step 1: Verify all routes work**

Navigate through every admin page in the browser:
- `/admin` — dashboard overview
- `/admin/brukere` — users list
- `/admin/brukere/{id}` — user detail
- `/admin/oppdrag` — jobs list
- `/admin/oppdrag/{id}` — job detail
- `/admin/betalinger` — payments
- `/admin/tvister` — disputes
- `/admin/aktivitetslogg` — audit log
- `/admin/ai-bruk` — AI usage
- `/admin/innstillinger` — settings

**Step 2: Fix any visual issues**

Ensure all pages use sand-50 background, teal-950 nav, white cards with proper borders.

**Step 3: Run build check**

```bash
npm run build
```

Fix any TypeScript or build errors.

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat(admin): complete admin dashboard — all pages and API routes"
```
