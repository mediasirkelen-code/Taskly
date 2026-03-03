# Meldinger (Messaging) UI Redesign

**Date:** 2026-03-03
**Status:** Approved

## Problem

The current messaging UI has several issues:
1. No slide-in animations when panels appear — everything pops in instantly
2. Unclear sender identity — hard to tell who sent which message
3. Cheap/flat look — text chevrons, plain borders, no visual depth
4. No mobile drawer for conversation list — just hides/shows columns
5. Context panel is plain text with no visual hierarchy

## Design

### Layout & Animations

Three-panel layout with smooth transitions:
- **Left panel** (conversation list): Slides in from left (`translateX(-100%) → 0`, 300ms ease-out). On mobile, accessible via Sheet drawer overlay (swipe from left or hamburger icon).
- **Center panel** (chat): Always visible. New messages fade-in with stagger.
- **Right panel** (context): Slides in from right (`translateX(100%) → 0`, 300ms ease-out) on desktop xl+ when conversation selected.

All animations respect `prefers-reduced-motion`.

### Mobile Drawer

- shadcn/ui Sheet component, opens from left side
- Shows GroupedConversationList inside the sheet
- Triggered by list/menu icon in chat header (replaces "Tilbake" link)
- Backdrop blur overlay

### Conversation List (Left Panel)

- Header: "Meldinger" title
- Job groups: `ChevronDown`/`ChevronRight` Lucide icons (replacing text "v"/">")
- Conversation items: 56px min height, avatar, name (bold if unread), 1-line message preview, relative time
- Active state: 3px left teal border + sand-50 background
- Unread badge: Teal circle with white count

### Chat Header

- Left: Avatar + sender name + online status dot
- Subtitle: Job title in muted text
- Right: Info button (toggles context panel on tablet/desktop), back/list button on mobile
- Subtle bottom shadow for depth separation

### Message Bubbles

**Message clustering:** Consecutive messages from the same sender within 2 minutes are clustered. Sender name label appears above first message in cluster only.

**Received messages (left-aligned):**
- Sender name label above first message in cluster (text-xs, font-medium, muted)
- Avatar shown on last message in cluster only
- Background: `bg-sand-100` (warm gray)
- Text: dark foreground
- Border radius: `rounded-2xl rounded-bl-md` (tail effect bottom-left)
- Timestamp below bubble, left-aligned

**Sent messages (right-aligned):**
- "Du" label above first message in cluster
- Background: `bg-primary` (teal)
- Text: white (`text-primary-foreground`)
- Border radius: `rounded-2xl rounded-br-md` (tail effect bottom-right)
- Timestamp + read status below, right-aligned
- Subtle shadow: `shadow-sm`

**Spacing:** 24px gap between different-sender clusters, 4px gap within same-sender clusters.

### Message Input

- Rounded container with `bg-sand-50` background
- Textarea: No visible border, placeholder "Skriv en melding...", auto-grows
- Send button: Teal circle (`bg-primary rounded-full`), white Send icon, `scale-105` on hover
- Typing indicator: Shown above input area with pulse dots animation

### Context Panel (Right, Desktop xl+)

Card-based sections with subtle borders:

**Job Card:**
- Title in semibold, category as muted tag
- Status: Colored badge pill (green=active, yellow=in_progress, gray=completed)
- Budget in bold with "kr" suffix
- Location with MapPin icon
- "Se full jobb" as text link

**Bid Card (if exists):**
- Amount highlighted in large semibold text
- Estimated days with Calendar icon
- Status badge
- Description truncated to 3 lines

**Profile Card:**
- Avatar + name
- Star rating with filled/empty stars
- Verification badge (ShieldCheck icon) if verified
- "Se profil" link

All sections collapsible with smooth height transitions.

## Files to Modify

- `src/components/messaging/messaging-shell.tsx` — Add animations, mobile drawer
- `src/components/messaging/message-thread.tsx` — Message clustering, new bubble styles, sender labels
- `src/components/messaging/message-input.tsx` — Pill-style input, styled send button
- `src/components/messaging/grouped-conversation-list.tsx` — Lucide chevrons, active border, styled badges
- `src/components/messaging/conversation-context-panel.tsx` — Card-based sections, status badges, icons
- `src/app/(dashboard)/meldinger/[id]/page.tsx` — Updated chat header, context panel toggle
- `src/app/(dashboard)/meldinger/page.tsx` — Empty state improvement

## Non-Goals

- No new database changes
- No new API endpoints
- No changes to realtime subscription logic
- No changes to server actions

---

# Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the messaging UI to be professional, animated, and clear about who-is-who.

**Architecture:** Pure UI refactor — update 7 existing component/page files. No new files, no backend changes. Uses existing shadcn/ui Sheet, Lucide icons, and Tailwind animations.

**Tech Stack:** Next.js App Router, React 19, Tailwind CSS 4, shadcn/ui, Lucide icons, Radix UI

---

### Task 1: Conversation List Polish — `grouped-conversation-list.tsx`

**Files:**
- Modify: `src/components/messaging/grouped-conversation-list.tsx`

**Step 1: Replace text chevrons with Lucide icons and style active state**

Replace the entire `grouped-conversation-list.tsx` content. Key changes:
- Import `ChevronDown`, `ChevronRight` from `lucide-react`
- Replace text `"v"` / `">"` with `<ChevronDown className="h-3.5 w-3.5" />` / `<ChevronRight className="h-3.5 w-3.5" />`
- Add rotation transition: `transition-transform duration-200` on chevron, rotate with `open ? "rotate-0" : "-rotate-90"`
- Active conversation: add `border-l-[3px] border-primary bg-sand-50` instead of just `bg-sand-100`
- Unread badge: Replace generic `Badge` with custom teal circle: `<span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">`
- Conversation item min-height: add `min-h-[56px]` to the Link wrapper
- Add `cursor-pointer` to job group button

**Step 2: Verify visually**

Run: `npm run dev`
Check: Navigate to `/meldinger`, confirm chevron icons animate, active conversation has teal left border, unread badges are teal circles.

**Step 3: Commit**

```bash
git add src/components/messaging/grouped-conversation-list.tsx
git commit -m "feat(meldinger): polish conversation list with icons, active border, styled badges"
```

---

### Task 2: Messaging Shell — Animations & Mobile Drawer — `messaging-shell.tsx`

**Files:**
- Modify: `src/components/messaging/messaging-shell.tsx`

**Step 1: Add Sheet drawer for mobile and slide-in animations**

Rewrite `messaging-shell.tsx`:
- Import `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle` from `@/components/ui/sheet`
- Import `MessageSquare` from `lucide-react`
- Add `useState` for `drawerOpen`
- Desktop (lg+): Keep the left panel as-is but add `animate-in slide-in-from-left duration-300` class
- Mobile (<lg): When `isConversationOpen`, show a floating button (top-left of chat) that opens the Sheet from the left side
- Sheet content: Render `<GroupedConversationList activeId={activeId} />` inside the sheet, with `onSelect` callback that closes the sheet (pass `onConversationSelect={() => setDrawerOpen(false)}` prop)
- Right context panel slide-in: Add `animate-in slide-in-from-right duration-300` (handled in `[id]/page.tsx` later)
- When not in a conversation on mobile, show the conversation list full-width (no drawer needed)
- Add `motion-safe:` prefix to animations for `prefers-reduced-motion`

**Step 2: Update GroupedConversationList to accept optional onSelect callback**

In `grouped-conversation-list.tsx`, add optional `onSelect?: () => void` prop. On each conversation `<Link>`, add `onClick={() => onSelect?.()}`.

**Step 3: Verify visually**

Run: `npm run dev`
Check mobile viewport (375px): Tap a conversation, see chat. Tap hamburger/list icon, Sheet slides from left with conversation list. Tap a conversation in sheet, it closes and navigates.
Check desktop: Left panel slides in on mount.

**Step 4: Commit**

```bash
git add src/components/messaging/messaging-shell.tsx src/components/messaging/grouped-conversation-list.tsx
git commit -m "feat(meldinger): add mobile drawer and slide-in animations"
```

---

### Task 3: Message Bubbles & Clustering — `message-thread.tsx`

**Files:**
- Modify: `src/components/messaging/message-thread.tsx`

**Step 1: Add message clustering logic**

Add a helper function `clusterMessages` that groups consecutive messages from the same sender within a 2-minute window:

```typescript
type MessageCluster = {
  senderId: string;
  messages: Message[];
  isOwn: boolean;
};

function clusterMessages(messages: Message[], currentUserId: string): MessageCluster[] {
  const clusters: MessageCluster[] = [];
  for (const msg of messages) {
    const last = clusters[clusters.length - 1];
    const timeDiff = last
      ? new Date(msg.created_at).getTime() - new Date(last.messages[last.messages.length - 1].created_at).getTime()
      : Infinity;
    if (last && last.senderId === msg.sender_id && timeDiff < 2 * 60 * 1000 && msg.message_type !== "system") {
      last.messages.push(msg);
    } else {
      clusters.push({
        senderId: msg.sender_id,
        messages: [msg],
        isOwn: msg.sender_id === currentUserId,
      });
    }
  }
  return clusters;
}
```

**Step 2: Redesign message rendering with clusters**

Replace the message rendering loop. For each cluster:
- Show sender name label above first message (otherName for received, "Du" for sent) — only for first cluster from that sender or when sender changes
- Avatar on left for received messages — only on last message in cluster
- Sent bubbles: `bg-primary text-primary-foreground rounded-2xl shadow-sm`. Last bubble in cluster gets `rounded-br-md` (tail). Others get full `rounded-2xl`.
- Received bubbles: `bg-sand-100 text-foreground rounded-2xl`. Last bubble gets `rounded-bl-md` (tail). Others get full `rounded-2xl`.
- Within-cluster gap: `mb-1` (4px). Between clusters: `mb-6` (24px).
- Timestamp: Only show on last message in cluster, below the bubble.
- Add `motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-200` to each message for entry animation.

**Step 3: Verify visually**

Run: `npm run dev`
Check: Open a conversation. Sent messages are teal with white text on the right. Received messages are sand-colored on the left. Sender name appears above clusters. Consecutive messages are tightly grouped. Different senders have clear spacing.

**Step 4: Commit**

```bash
git add src/components/messaging/message-thread.tsx
git commit -m "feat(meldinger): redesign message bubbles with clustering and sender labels"
```

---

### Task 4: Message Input Redesign — `message-input.tsx`

**Files:**
- Modify: `src/components/messaging/message-input.tsx`

**Step 1: Restyle input area**

- Outer container: `bg-sand-50 rounded-2xl border border-sand-200 mx-4 mb-4 flex items-end gap-2 px-3 py-2` (replaces the plain `border-t p-4`)
- Textarea: Add `border-0 bg-transparent shadow-none focus-visible:ring-0 resize-none` to remove all borders
- Send button: Replace `Button size="icon"` with a custom circle: `<button className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-40">` with `<Send className="h-4 w-4" />` inside
- Keep existing keyboard handling and optimistic clear logic unchanged

**Step 2: Verify visually**

Run: `npm run dev`
Check: Input area is a rounded pill at the bottom. Send button is a teal circle. Hover scales it up slightly. Pressing Enter sends, Shift+Enter adds newline.

**Step 3: Commit**

```bash
git add src/components/messaging/message-input.tsx
git commit -m "feat(meldinger): redesign message input with pill-style container"
```

---

### Task 5: Typing Indicator — `typing-indicator.tsx`

**Files:**
- Modify: `src/components/messaging/typing-indicator.tsx`

**Step 1: Add animated dots**

Replace the simple `animate-pulse` text with three bouncing dots:

```tsx
<div className="flex items-center gap-1.5 px-4 py-2">
  <span className="text-xs font-medium text-muted-foreground">{typing.name}</span>
  <span className="flex items-center gap-0.5">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 motion-safe:animate-bounce"
        style={{ animationDelay: `${i * 150}ms`, animationDuration: '800ms' }}
      />
    ))}
  </span>
</div>
```

**Step 2: Commit**

```bash
git add src/components/messaging/typing-indicator.tsx
git commit -m "feat(meldinger): add bouncing dots to typing indicator"
```

---

### Task 6: Chat Header & Context Panel Toggle — `[id]/page.tsx`

**Files:**
- Modify: `src/app/(dashboard)/meldinger/[id]/page.tsx`

**Step 1: Redesign chat header**

Replace the current header `<div className="flex items-center gap-3 border-b px-4 py-3">` with:
- Import `Avatar`, `AvatarFallback`, `AvatarImage` from `@/components/ui/avatar`
- Import `ArrowLeft`, `Info` from `lucide-react`
- Left side: `<Link href="/meldinger" className="lg:hidden">` with `<ArrowLeft>` icon
- Avatar of other party (small)
- Name + job title column
- Right side: Info icon button (for future context panel toggle on tablet, currently just visual)
- Add subtle shadow: `shadow-[0_1px_3px_rgba(0,0,0,0.05)]` to the header div

**Step 2: Add slide-in animation to context panel**

On the context panel wrapper `<div className="hidden w-72 ... xl:block xl:w-80">`, add:
`motion-safe:animate-in motion-safe:slide-in-from-right motion-safe:duration-300`

**Step 3: Verify visually**

Run: `npm run dev`
Check desktop: Header shows avatar + name + job title. Context panel slides in from right.
Check mobile: Back arrow replaces "Tilbake" text. Header is clean and professional.

**Step 4: Commit**

```bash
git add src/app/(dashboard)/meldinger/[id]/page.tsx
git commit -m "feat(meldinger): redesign chat header with avatar, improve context panel animation"
```

---

### Task 7: Context Panel Redesign — `conversation-context-panel.tsx`

**Files:**
- Modify: `src/components/messaging/conversation-context-panel.tsx`

**Step 1: Card-based layout with icons and status badges**

Replace the flat text layout with card sections:
- Import icons: `Briefcase`, `MapPin`, `Calendar`, `Star`, `ShieldCheck`, `ExternalLink` from `lucide-react`
- Import `Avatar`, `AvatarFallback`, `AvatarImage` from `@/components/ui/avatar`
- **Job section**: Wrap in a card-like container (`rounded-xl border bg-card p-4 space-y-3`). Title in semibold. Category as a small muted pill/tag. Status as a colored badge: green (`bg-teal-100 text-teal-800`) for active, yellow (`bg-amber-100 text-amber-800`) for in_progress, gray for completed. Budget line with bold amount. Location with `MapPin` icon. "Se full jobb" with `ExternalLink` icon.
- **Bid section**: Same card style. Amount in large text (`text-lg font-bold`). Estimated days with `Calendar` icon. Status badge.
- **Profile section**: Card with `Avatar` (larger, size default). Name in semibold. Star rating: render filled/empty star icons. Verified: `ShieldCheck` icon in teal with "Verifisert" text. "Se profil" link.
- Replace `<Separator />` with spacing between cards (`space-y-3` on outer container).

**Step 2: Status badge helper**

Add a `StatusBadge` helper component:

```tsx
function StatusBadge({ status }: { status: string }) {
  const label = statusLabel[status] ?? status;
  const colors: Record<string, string> = {
    open: "bg-teal-100 text-teal-800",
    in_progress: "bg-amber-100 text-amber-800",
    completed: "bg-sand-200 text-foreground",
    cancelled: "bg-red-100 text-red-800",
    accepted: "bg-teal-100 text-teal-800",
    rejected: "bg-red-100 text-red-800",
    pending: "bg-amber-100 text-amber-800",
    withdrawn: "bg-sand-200 text-muted-foreground",
  };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", colors[status] ?? "bg-muted text-muted-foreground")}>
      {label}
    </span>
  );
}
```

**Step 3: Verify visually**

Run: `npm run dev`
Check desktop xl: Context panel shows card-based sections with colored status badges, icons, and clear visual hierarchy.

**Step 4: Commit**

```bash
git add src/components/messaging/conversation-context-panel.tsx
git commit -m "feat(meldinger): redesign context panel with cards, icons, and status badges"
```

---

### Task 8: Empty State — `meldinger/page.tsx`

**Files:**
- Modify: `src/app/(dashboard)/meldinger/page.tsx`

**Step 1: Improve empty state with icon and better copy**

```tsx
import { MessageSquare } from "lucide-react";

export default function MeldingerPage() {
  return (
    <div className="hidden lg:flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand-100">
        <MessageSquare className="h-7 w-7 text-muted-foreground/60" />
      </div>
      <div className="text-center">
        <p className="font-medium">Ingen samtale valgt</p>
        <p className="mt-1 text-sm">Velg en samtale fra listen til venstre</p>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/(dashboard)/meldinger/page.tsx
git commit -m "feat(meldinger): improve empty state with icon and better copy"
```

---

### Task 9: Final Visual QA

**Step 1: Run build to check for type errors**

Run: `npm run build`
Expected: No TypeScript errors, successful build.

**Step 2: Visual check at all breakpoints**

Run: `npm run dev`
Check at 375px (mobile), 768px (tablet), 1024px (desktop), 1440px (wide):
- Mobile: Conversation list shows full-width. Opening a conversation shows chat with back arrow and drawer button. Sheet slides from left.
- Tablet/Desktop: Two-column layout, left panel slides in.
- Wide desktop: Three-column with context panel sliding in from right.
- All animations smooth, reduced-motion users see instant transitions.

**Step 3: Final commit if any fixes needed**

```bash
git add -A
git commit -m "fix(meldinger): final QA polish"
```
