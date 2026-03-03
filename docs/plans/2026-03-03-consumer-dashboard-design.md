# Consumer Dashboard Design

**Date:** 2026-03-03
**Status:** Approved

## Problem

Consumer users (role=consumer) have no dashboard. The `(dashboard)` route group is business-only and redirects consumers to the homepage. Consumers can post jobs via `/opprett-jobb` but have no way to view their jobs, manage bids, or track progress.

## Architecture

Separate `(consumer)` route group with its own layout, following Next.js 16 best practices for role-based dashboards. The existing `(dashboard)` business group remains unchanged.

### Routing

`proxy.ts` rewrites `/dashboard` (and consumer-specific paths) to the correct route group based on user role. Auth and role checks happen in the layout server component, not in the proxy.

### File Structure

```
src/app/
  (consumer)/
    layout.tsx                      # Auth + role=consumer check, sidebar
    dashboard/page.tsx              # Overview stats + recent activity
    mine-jobber/page.tsx            # All posted jobs with status tabs
    mine-jobber/[id]/page.tsx       # Job detail with bid management
    meldinger/page.tsx              # Conversations
    meldinger/[id]/page.tsx         # Conversation thread
    profil/page.tsx                 # Profile settings
    varsler/page.tsx                # Notifications
  (dashboard)/                      # Business dashboard (unchanged)
```

## Consumer Layout

Server component that:
1. Fetches user and profile
2. Checks `role === "consumer"` (redirect business→`/dashboard`, admin→`/admin`)
3. Renders `ConsumerSidebar` with nav links
4. Same mobile Sheet pattern as business layout

### Consumer Sidebar Nav

| Label | Path | Icon |
|-------|------|------|
| Oversikt | /dashboard | LayoutDashboard |
| Mine jobber | /mine-jobber | Briefcase |
| Legg ut jobb | /opprett-jobb | PlusCircle |
| Meldinger | /meldinger | MessageSquare |
| Varsler | /varsler | Bell |
| Profil | /profil | User |

## Pages

### Consumer Dashboard (`/dashboard`)

Task-oriented overview showing what needs attention:

- **Stats row (4 cards):** Aktive jobber, Nye anbud, Uleste meldinger, Fullforte jobber
- **Needs attention section:** New bids awaiting response, completed jobs needing review
- **Active jobs:** Compact list of open/in-progress jobs with bid count badges
- **Quick action:** "Legg ut ny jobb" CTA button

### Mine Jobber (`/mine-jobber`)

All posted jobs with filtering:

- **Status tabs:** Alle | Aktive | Fullforte | Kansellerte
- **Job cards:** Title, status badge, bid count, city, created date
- Click a job → `/mine-jobber/[id]`

### Mine Jobber Detail (`/mine-jobber/[id]`)

Single job with bid management:

- **Job info header:** Title, description, budget, deadline, category, images
- **Bids section:** All bids listed with:
  - Business name, company, rating, bid amount, estimated days, message
  - "Aksepter" / "Avsl" actions per bid
  - Accepted bid highlighted
- **Status management:** Mark job as completed or cancelled
- **Messages:** Link to conversation with accepted business

### Shared Pages

Meldinger, Profil, Varsler have their own route files in `(consumer)/` that render similar UI to the business versions, adapted for consumer context.

## Server Actions

New actions needed:

- **`acceptBid(bidId)`** — Sets bid.status="accepted", job.status="in_progress", rejects other bids on same job
- **`rejectBid(bidId)`** — Sets bid.status="rejected"
- **`updateJobStatus(jobId, status)`** — Consumer marks job as "completed" or "cancelled"

## Data Access

Supabase RLS policies already scope data to the authenticated user:
- `jobs`: consumer sees own jobs (consumer_id = auth.uid())
- `bids`: consumer sees bids on own jobs
- `messages`: consumer sees conversations they're part of
- `payments`: consumer sees payments where payer_id = auth.uid()

No new RLS policies needed — existing policies cover consumer access patterns.

## Components

### New Components
- `ConsumerSidebar` — nav + user info for consumer layout
- `ConsumerStatCard` — stat display (or reuse existing `StatCard`)
- `BidCard` — bid display with accept/reject actions
- `JobStatusBadge` — status badges for consumer's jobs

### Reusable from Business Dashboard
- `StatCard` from `src/components/dashboard/`
- Messaging components from `src/components/messaging/`
- `Sheet` pattern for mobile sidebar
- `Avatar`, `Badge`, `Card` UI primitives

## Proxy Changes

Add consumer route detection to `src/lib/supabase/middleware.ts`:
- Consumer-specific paths (`/mine-jobber`) added to protected routes
- Shared paths (`/meldinger`, `/varsler`, `/profil`) work for both roles under their respective route groups
