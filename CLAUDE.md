# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Taskly is a Norwegian marketplace for handyman/craftsperson services (similar to TaskRabbit). Users post jobs, businesses bid on them, and the platform handles messaging, payments, and verification. All user-facing text and URL slugs are in Norwegian (Bokmål).

## Commands

```bash
npm run dev      # Dev server at http://localhost:3000
npm run build    # Production build
npm run lint     # ESLint
```

No test runner is configured.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict)
- **Database:** Supabase (PostgreSQL with RLS, pgvector for embeddings)
- **Auth:** Supabase Auth + Criipto (Norwegian BankID/Vipps verification)
- **UI:** Tailwind CSS 4, shadcn/ui (New York style), Radix UI, Lucide icons
- **Payments:** Stripe + Stripe Connect
- **AI:** OpenAI embeddings for smart job matching
- **Deployment:** Netlify with `@netlify/plugin-nextjs`
- **URL State:** nuqs for search params

## Architecture

### Route Groups (`src/app/`)

- `(auth)/` — Login, register, forgot password. Split-screen layout with hero image.
- `(dashboard)/` — Protected user area. Dual sidebar layout (business vs consumer). Routes: `/dashboard`, `/finn-jobber`, `/mine-jobber`, `/mine-anbud`, `/meldinger`, `/profil`, `/varsler`.
- `(admin)/` — Admin panel gated by `AdminGate` client component checking user role. Routes under `/admin/*`.
- Public pages at root level: `/opprett-jobb`, `/tjenester`, `/bedrift/[slug]`, `/priser`, `/grunnlegger`, etc.

### User Roles

- `consumer` — Posts jobs, receives bids
- `business` — Bids on jobs, manages company profile
- `admin` — Full moderation dashboard

### Supabase Clients (`src/lib/supabase/`)

- `client.ts` — Browser client (public anon key)
- `server.ts` — Four variants:
  - `createClient()` — nullable, for optional auth checks
  - `createRequiredClient()` — throws if env vars missing
  - `createDashboardClient()` — guaranteed non-null for protected pages
  - `createServiceClient()` — service role key for elevated operations
- `middleware.ts` — Session refresh, auth redirects, admin role checks

### Server Actions (`src/lib/actions/`)

All mutations go through server actions with `"use server"` directive. Pattern:
1. Get Supabase client
2. Validate input with Zod schema from `src/lib/validations.ts`
3. Query/mutate Supabase
4. Call `revalidatePath()` to bust cache
5. Return `{ success, error, data? }`

Key action files: `auth.ts`, `jobs.ts`, `bids.ts`, `messages.ts`, `business.ts`, `profile.ts`, `reviews.ts`, `notifications.ts`, `bookmarks.ts`, `verify-business.ts`, `brreg.ts` (Norwegian business registry), `founding-members.ts` (founding member signups).

### API Routes (`src/app/api/`)

Admin endpoints under `/api/admin/*` use `requireAdmin()` helper. AI endpoints under `/api/ai/*` handle embeddings and job matching.

### Validation (`src/lib/validations.ts`)

All Zod schemas with Norwegian error messages. Key schemas: `registerSchema`, `loginSchema`, `jobSchema`, `bidSchema`, `messageSchema`, `businessProfileSchema`, `reviewSchema`, `foundingMemberSchema`.

### Database

- Types generated in `src/types/database.ts`
- Migrations in `supabase/migrations/`
- Key enums: `UserRole`, `JobStatus`, `BidStatus`, `NotificationType`, `VerificationStatus`
- RLS enforced at DB level; actions also verify user participation

### Styling

- Brand colors: Slate primary (`#3D5A73`), Rose accent (`#B5606A`), Slate-900 dark (`#1E2E3B`), Cream warm-accent (`#F5F0E8`)
- CSS variables defined in `src/app/globals.css`
- `cn()` utility in `src/lib/utils.ts` (clsx + tailwind-merge)
- Fonts: Plus Jakarta Sans (body), Outfit (headings via `font-heading`)

### Visual Assets

**Lucide Icons (inline/UI):**
- Lucide React icons for inline UI elements (buttons, nav, form fields)
- Color: `text-primary` default, `text-muted-foreground` for inactive
- Sizes: `size-4` (inline), `size-5` (buttons)

**Legacy icons/illustrations:** `public/icons/` and `public/illustrations/` contain paper-craft assets from earlier brand iteration. Still used in some sections but the paper-craft style is being phased out.

### Key Patterns

- **Path alias:** `@/*` maps to `./src/*`
- **Data fetching:** Server components fetch data, pass as props to client components
- **State:** URL params via nuqs for filters/pagination, React hooks for UI state
- **Forms:** FormData + Zod validation, `useTransition` for pending state, optimistic UI updates
- **Currency:** `formatNOK()` in `src/lib/utils.ts` for Norwegian Krone formatting
- **Images:** Supabase storage, Next.js Image with remote patterns for `*.supabase.co`
- **Toasts:** Sonner for notifications
- **Static data:** `src/data/` for pricing tiers, categories, etc.
- **Animations:** `RevealOnScroll`, `StaggerChildren`/`StaggerChild` from `src/components/animations/`

### Pricing & Go-to-Market

- **Pricing page:** `/priser` — 3 tiers (Gratis/Proff/Premium), monthly/yearly toggle via nuqs, comparison table, FAQ
- **Founding member program:** `/grunnlegger` — signup form for first 50 businesses, stored in `founding_members` table
- **Pricing data:** `src/data/pricing.ts` — tier definitions, features, FAQ content
- **DB:** `founding_members` table (public insert RLS), `businesses.is_founding_member` + `founding_member_at` columns
