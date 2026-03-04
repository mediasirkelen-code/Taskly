# Messenger Redesign — Full-Width Marketplace Messenger

**Date:** 2026-03-04
**Status:** Approved
**Style reference:** Finn.no marketplace messenger pattern

## Problem

The current messenger UX feels disjointed:
- Dashboard sidebar disappears when entering a conversation, replaced by an awkward collapsed avatar strip
- Conversation list is sparse (no message previews, no timestamps on rows)
- No way to bid on a job from within a conversation — businesses must navigate back to the job listing
- The "+ Ny melding" button has no function (conversations are initiated through bids)
- Overall layout transitions feel like leaving the app

## Design

### Layout: Full-Width Three-Column Messenger

When navigating to `/meldinger`, the messenger takes over the full content area — no dashboard sidebar.

```
┌────────────────────────────────────────────────────────────────────┐
│  Global nav (logo, links, avatar)                                  │
├────────────────┬───────────────────────────┬───────────────────────┤
│ Conversation   │  Chat thread              │  Context panel        │
│ list (280px)   │  (flex-1)                 │  (300px, xl only)     │
└────────────────┴───────────────────────────┴───────────────────────┘
```

- **No dashboard sidebar** — replaced by conversation list
- **"Tilbake" link** top-left to return to dashboard
- **Conversation list always visible** on desktop (no collapsing to avatar strip)
- **Context panel** visible at `xl` (1280px+), hidden on smaller screens (accessible via header icon)

### Conversation List (Left Panel)

**Header:**
- "Tilbake" link (arrow + text) back to `/dashboard`
- Search input to filter by name or job title

**Job group headers:**
- Job title (truncated) + status badge (Aktiv/Kansellert/Fullført)
- Chevron toggle — open by default for active jobs, closed for finished
- Subtle background tint to separate from conversation rows

**Conversation rows:**
- Avatar (36px) + name (bold if unread) + relative timestamp
- Last message preview (single line, truncated, muted unless unread)
- Unread dot or count badge on the right
- Active conversation: left border accent + light background
- Hover: subtle background shift

**Removed:** The "+ Ny melding" button (conversations are initiated through bids, not freeform).

**Empty state:** Illustration + "Ingen samtaler ennå" + CTA to post/find jobs.

### Conversation View (Chat Area)

**Header bar:**
- Avatar + name + job status badge
- Job title as subtitle
- "..." menu (report, block, etc.)
- On mobile: back arrow to conversation list

**Message thread:**
- Chat bubbles — sent (right, primary-tinted bg) vs received (left, muted bg)
- Clustered by sender with timestamp between clusters
- No "Du" label needed — bubble position indicates sender
- Special message types as rich cards:
  - **Bid card** — amount, estimated days, description, accept/reject buttons (consumer) or status badge (business)
  - **System messages** — "Anbud akseptert", "Jobb fullført" etc., centered with muted styling
- Typing indicator at bottom of thread

**Message input:**
- Text input with placeholder "Skriv en melding..."
- Paperclip for file/image attachment (left)
- Emoji picker (right of input)
- Send button (right, only active when input has content)

### Context Panel (Right Side)

Visible on `xl` (1280px+). On smaller screens, accessible via icon button in chat header (opens as sheet).

**JOBB section:** Title, category badge, budget range, location, "Se full jobb →" link, status badge.

**ANBUD section (business, no bid yet):**
- "Send anbud" button that expands to inline form (beløp, beskrivelse, estimerte dager)
- Form submits and creates bid card in chat thread

**ANBUD section (business, bid sent):**
- Bid amount, estimated days, status badge (Venter/Akseptert/Avslått)
- "Endre" and "Trekk" buttons for pending bids

**ANBUD section (consumer, bid received):**
- Bid details + "Aksepter" / "Avslå" buttons (mirrors card buttons in chat)

**OPPDRAGSGIVER / BEDRIFT section:**
- Avatar, name, member since / rating / verification badge
- "Se profil →" link

### In-Chat Bidding Flow

**Business side:**
1. Opens conversation → sees job details in context panel
2. Clicks "Send anbud" in ANBUD section → inline form expands
3. Fills in amount, description, estimated days → submits
4. Bid card appears in chat thread as a special message
5. Context panel updates to show bid status + Endre/Trekk buttons

**Consumer side:**
1. Receives bid card in chat thread with Aksepter/Avslå buttons
2. Can also see bid details in context panel with same buttons
3. Taps Aksepter → card updates to show "Akseptert" badge, system message appears
4. Context panel updates, job status progresses

**Bid updates:** If business edits their bid, a new bid card appears in chat ("Oppdatert anbud") replacing the action buttons on the old card. Only the latest bid card has active buttons.

### Responsive Behavior

**Desktop `xl` (1280px+):**
- Three columns: conversation list (280px) + chat (flex) + context panel (300px)

**Large tablet / small desktop `lg` (1024px–1279px):**
- Two columns: conversation list (280px) + chat (flex)
- Context panel hidden, accessible via icon button in chat header

**Tablet `md` (768px–1023px):**
- Single column: conversation list OR chat (not both)
- Tapping a conversation navigates to full-width chat
- Back arrow returns to list
- Context panel via bottom sheet

**Mobile `sm` (<768px):**
- Same as tablet — single column, list → chat transitions
- Context panel as bottom sheet (swipe up)
- Bid form appears as bottom sheet too

**Key rule:** No collapsed avatar strip at any breakpoint. Either the full list is visible or it's hidden with a back button.

## Files Affected

### Modify
- `src/app/(dashboard)/meldinger/layout.tsx` — full-width layout, hide dashboard sidebar
- `src/app/(dashboard)/meldinger/page.tsx` — empty state redesign
- `src/app/(dashboard)/meldinger/[id]/page.tsx` — conversation view with bid cards
- `src/components/messaging/messaging-shell.tsx` — remove collapsed panel, new three-column layout
- `src/components/messaging/grouped-conversation-list.tsx` — add message previews, timestamps, search
- `src/components/messaging/message-thread.tsx` — bid card rendering, system messages
- `src/components/messaging/conversation-context-panel.tsx` — inline bid form, bid actions
- `src/components/messaging/realtime-messenger-provider.tsx` — bid card events
- `src/lib/actions/messages.ts` — bid-as-message creation
- `src/lib/actions/bids.ts` — in-chat bid submission, accept/reject

### Create
- `src/components/messaging/bid-card.tsx` — rich bid card component (chat thread)
- `src/components/messaging/inline-bid-form.tsx` — bid form for context panel
- `src/components/messaging/system-message.tsx` — centered system event messages
