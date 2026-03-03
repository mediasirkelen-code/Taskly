# Admin Dashboard Design

**Date:** 2026-03-03
**Status:** Approved
**Approach:** Direct port of Mediasirkelen admin, adapted to Taskly's schema, palette, and domain

## Decisions

- **Scope:** Full mirror — all primary + relevant secondary pages
- **Visual style:** Taskly's own palette (teal/terracotta/sand), not Mediasirkelen's navy/purple
- **Data fetching:** API routes with client-side fetch (like Mediasirkelen)
- **DB schema:** Include Supabase migrations for missing columns/tables
- **Secondary pages:** Aktivitetslogg, AI-bruk, Innstillinger (skip Blogg, SEO, Agent, Kontrakter)

## Navigation

Sticky top nav with `teal-950` background:

- **Primary tabs:** Oversikt | Brukere | Oppdrag | Betalinger | Tvister
- **"Mer" dropdown:** Aktivitetslogg | AI-bruk | Innstillinger
- **Right side:** Notification bell + user avatar/name
- Logo text: "Taskly Admin"

## Route Structure

```
src/app/(admin)/
├── layout.tsx                    # Auth gate + top nav
└── admin/
    ├── page.tsx                  # Oversikt (dashboard)
    ├── brukere/
    │   ├── page.tsx              # User list + filters
    │   └── [id]/page.tsx         # User detail + actions
    ├── oppdrag/
    │   ├── page.tsx              # Job list + moderation
    │   └── [id]/page.tsx         # Job detail + moderation actions
    ├── betalinger/page.tsx       # Payments overview
    ├── tvister/page.tsx          # Disputes management
    ├── aktivitetslogg/page.tsx   # Audit log
    ├── ai-bruk/page.tsx          # AI/embedding usage stats
    └── innstillinger/page.tsx    # Platform settings
```

## API Routes

```
src/app/api/admin/
├── stats/route.ts                # Dashboard KPIs + projections
├── users/route.ts                # Users list (paginated, filtered, searchable)
├── users/[id]/route.ts           # User detail + suspend/unsuspend actions
├── jobs/route.ts                 # Jobs list + moderation filter
├── jobs/[id]/route.ts            # Job detail + approve/flag/reject
├── payments/route.ts             # Payment transactions + summaries
├── disputes/[id]/resolve/route.ts # Dispute resolution
└── audit-log/route.ts            # Admin action log
```

## Shared Components

```
src/components/admin/
├── admin-top-nav.tsx             # Teal-themed top navigation
├── admin-stat-card.tsx           # KPI card (teal/terracotta/danger variants)
├── admin-data-table.tsx          # Generic data table with column rendering
├── admin-pagination.tsx          # Page controls
├── admin-moderation-actions.tsx  # Approve/Flag/Reject buttons
└── dispute-card.tsx              # Dispute detail card
```

## Database Migration

```sql
-- Jobs: add moderation fields
ALTER TABLE jobs ADD COLUMN moderation_status text DEFAULT 'pending';
ALTER TABLE jobs ADD COLUMN moderation_note text;
ALTER TABLE jobs ADD COLUMN moderated_by uuid REFERENCES profiles(id);
ALTER TABLE jobs ADD COLUMN moderated_at timestamptz;

-- Profiles: add suspension fields
ALTER TABLE profiles ADD COLUMN is_suspended boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN suspended_at timestamptz;
ALTER TABLE profiles ADD COLUMN suspension_reason text;

-- Admin audit log
CREATE TABLE admin_audit_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id uuid REFERENCES profiles(id),
  admin_name text,
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Disputes table
CREATE TABLE disputes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id uuid REFERENCES jobs(id),
  consumer_id uuid REFERENCES profiles(id),
  business_id uuid REFERENCES profiles(id),
  reason text NOT NULL,
  description text,
  status text DEFAULT 'open',
  resolution_type text,
  resolution_amount numeric,
  resolved_at timestamptz,
  escrow_amount numeric,
  created_at timestamptz DEFAULT now()
);
```

## Page Designs

### Oversikt (Dashboard)

- Time-based welcome greeting ("God morgen/ettermiddag/kveld, {name}")
- 4 KPI cards in a row: Total brukere, Aktive oppdrag, Inntekter (7d), Apne tvister
  - Each with icon, value, trend arrow (green/red), optional badge
- Revenue projection card (3 columns): Oppdragsinntekt, Abonnement MRR, Totalt projektert
- Main area (2/3 width): Revenue bar chart (Recharts, 7-day, teal bars for provisjon + lighter teal for abonnement)
- Sidebar (1/3 width): Moderation panel (pending/flagged/approved counts) + AI Agent panel (runs, cost, pending)
- Bottom left (3/5): Recent registrations table (5 latest users with avatar, name, role badge, status, date)
- Bottom right (2/5): Activity feed (colored dots by action type, admin name, action, relative time)

### Brukere (Users)

- Search input + role filter tabs (Alle/Frilansere/Bedrifter/Admin) + status filter tabs (Alle/Aktive/Suspendert)
- AdminDataTable columns: avatar+name+email | role badge | subscription badge | status badge | registration date
- 20 items per page, debounced search (300ms)
- Click row -> user detail page

### Brukere Detail

- Left (2/3): Profile card (avatar, name, email, role/status badges, bio, skills), stats grid (jobs/bids/reviews counts), tabs (Oversikt/Oppdrag/Anbud/Anmeldelser)
- Right (1/3): Actions card — Suspend/Unsuspend button with confirmation dialog + reason textarea
- Shows suspension reason in red box if suspended

### Oppdrag (Jobs)

- Search input + moderation filter tabs (Alle/Venter/Godkjent/Flagget/Avvist)
- AdminDataTable columns: title+company | budget (NOK) | status badge | moderation badge | created date
- 20 items per page, debounced search
- Click row -> job detail page

### Oppdrag Detail

- Left (2/3): Job details card (title, description, budget, category, location, date, status badges), bids card (list with business avatar, name, amount, status)
- Right (1/3): Consumer card (link to user detail), moderation card (current status + note + AdminModerationActions)
- Moderation actions: Godkjenn, Flagg, Avvis — each with optional note textarea (required for reject)

### Betalinger (Payments)

- 4 summary cards: Total volum, Platform inntekt, Snitt (fullforte), Ventende captures
- Period filter tabs: Alle / Denne uken / Denne maneden / Siste 3 mnd
- AdminDataTable columns: job title | business name | freelancer name | amount | platform fee | status badge | date

### Tvister (Disputes)

- Tab bar: Apne (count) / Loste (count)
- Empty state with icon + message when no disputes
- DisputeCard: title + status badge + escrow amount, two-party display (consumer vs business), reason, description
- Resolution actions (only if open): Frigi (release to business), Refunder (back to consumer), Delvis refusjon (partial with amount input)

### Aktivitetslogg (Audit Log)

- Chronological feed of all admin actions
- Filterable by action type, admin, entity type
- Columns: admin name, action, entity type, entity ID, details, timestamp

### AI-bruk

- Embedding queue stats: total processed, pending, failed
- Cost tracking
- Recent embedding jobs table

### Innstillinger

- Platform fee percentage
- Categories management (add/edit/reorder/disable)
- Feature flags

## Design Tokens

| Element | Value |
|---------|-------|
| Top nav background | `teal-950` (#062E2F) |
| Active nav pill | `teal-700` (#0D6B6E) |
| Page background | `sand-50` (#FAFAF7) |
| Card background | white |
| Card border | `teal-900/6` |
| Primary stat icon bg | `teal-700` |
| Accent stat icon bg | `terracotta-600` (#C4663B) |
| Danger stat icon bg | red-600 |
| Chart bars | `teal-700` + `teal-400` |
| Role badges | teal variants |
| Status badges | green (active), red (suspended), yellow (pending) |
| Moderation badges | green (approved), yellow (pending), red (rejected), orange (flagged) |

## Auth & Security

- Admin layout uses AuthProvider + AdminGate (check role === "admin")
- All API routes call `requireAdmin()` before processing
- `logAdminAction()` called on every mutation (suspend, moderate, resolve dispute)
- Middleware already protects `/admin` routes (redirects non-admins)

## Data Fetching Pattern

All admin pages use client-side fetch with this pattern:

```typescript
const [data, setData] = useState(null)
const [page, setPage] = useState(1)
const [loading, setLoading] = useState(true)

const fetchData = useCallback(async () => {
  setLoading(true)
  const params = new URLSearchParams({ page, limit: 20, ...filters })
  const res = await fetch(`/api/admin/endpoint?${params}`)
  if (res.ok) {
    const json = await res.json()
    setData(json)
  }
  setLoading(false)
}, [page, filters])

useEffect(() => { fetchData() }, [fetchData])
useEffect(() => { setPage(1) }, [filters]) // reset on filter change
```

Search uses 300ms debounce. Pagination is offset-based with 20 items per page.

## Reference

Ported from Mediasirkelen admin at `/home/william/Documents/mediasirkelen---oppdragsplattform/src/app/(admin)/`.
