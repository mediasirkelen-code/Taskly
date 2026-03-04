# Messenger Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the messenger into a full-width, three-column marketplace messenger with in-chat bidding.

**Architecture:** Replace the current dashboard-sidebar-plus-messenger layout with a dedicated messenger experience. When users navigate to `/meldinger`, the dashboard sidebar hides and the messenger takes over with conversation list (left) + chat (center) + context panel (right). Bid submission and acceptance happen inline within the conversation.

**Tech Stack:** Next.js App Router, React 19, Tailwind CSS 4, Supabase Realtime, shadcn/ui, Radix Sheet

**Design doc:** `docs/plans/2026-03-04-messenger-redesign.md`

---

### Task 1: Hide Dashboard Sidebar on Messenger Routes

The dashboard layout currently always shows the sidebar. We need to hide it when on `/meldinger` routes so the messenger can take over the full width.

**Files:**
- Modify: `src/app/(dashboard)/layout.tsx:209-236`

**Step 1: Add pathname detection to conditionally hide sidebar**

The dashboard layout is a server component, so we can't use `usePathname`. Instead, create a small client wrapper that conditionally renders the sidebar based on pathname.

Create a client component `src/components/dashboard/dashboard-layout-client.tsx`:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function DashboardLayoutClient({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isMessenger = pathname.startsWith("/meldinger");

  if (isMessenger) {
    return (
      <div className="mx-auto px-0 sm:px-4 sm:py-6 lg:px-8" style={{ maxWidth: "80%" }}>
        {children}
      </div>
    );
  }

  return (
    <div className="mx-auto px-4 py-6 sm:px-6 lg:px-8" style={{ maxWidth: "80%" }}>
      <DashboardShell
        sidebar={sidebar}
        mobileTrigger={
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Menu className="mr-2 h-4 w-4" />
                Meny
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-4">
              {sidebar}
            </SheetContent>
          </Sheet>
        }
      >
        {children}
      </DashboardShell>
    </div>
  );
}
```

**Step 2: Update dashboard layout to use the client wrapper**

In `src/app/(dashboard)/layout.tsx`, replace the JSX return (lines 209-236) with:

```tsx
return (
  <RealtimeMessengerProvider
    userId={user.id}
    userName={profile.full_name ?? "Bruker"}
    initialUnreadTotal={unreadMessageCount}
  >
    <DashboardLayoutClient sidebar={sidebarContent}>
      {children}
    </DashboardLayoutClient>
  </RealtimeMessengerProvider>
);
```

Add the import at the top:
```tsx
import { DashboardLayoutClient } from "@/components/dashboard/dashboard-layout-client";
```

Remove unused imports: `Sheet`, `SheetContent`, `SheetTrigger`, `Button`, `Menu`.

**Step 3: Verify**

Run: `npm run dev`
- Navigate to `/dashboard` — sidebar should be visible as before
- Navigate to `/meldinger` — sidebar should be gone, messenger fills the space
- Navigate back to `/dashboard` — sidebar returns

**Step 4: Commit**

```
feat(messenger): hide dashboard sidebar on messenger routes
```

---

### Task 2: Redesign MessagingShell — Three-Column Layout

Replace the current messaging shell (with its collapsed avatar strip) with a clean three-column layout.

**Files:**
- Rewrite: `src/components/messaging/messaging-shell.tsx`

**Step 1: Rewrite the messaging shell**

Replace the entire file with a new three-column layout. Key changes:
- Remove `CollapsedPanel` component entirely
- Remove `panelExpanded` state
- Always show conversation list on `lg+`
- Add "Tilbake" link to dashboard
- Add search input (UI only for now, filtering in Task 3)

```tsx
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GroupedConversationList } from "./grouped-conversation-list";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function MessagingShell({
  error,
  children,
}: {
  error: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isConversationOpen = pathname !== "/meldinger";
  const activeId = pathname.startsWith("/meldinger/")
    ? pathname.split("/meldinger/")[1]
    : undefined;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Kunne ikke laste meldinger</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Prøv igjen senere.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile drawer for conversation list */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle>Meldinger</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto h-[calc(100%-57px)]">
            <GroupedConversationList
              activeId={activeId}
              search={search}
              onSelect={() => setDrawerOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex h-[calc(100vh-5rem)] overflow-hidden rounded-xl border bg-background">
        {/* Left column — conversation list */}
        <div
          className={cn(
            "shrink-0 flex-col border-r bg-background",
            isConversationOpen
              ? "hidden lg:flex lg:w-72 xl:w-80"
              : "flex w-full lg:w-72 xl:w-80"
          )}
        >
          {/* Header with back link + search */}
          <div className="shrink-0 space-y-3 border-b px-4 py-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Tilbake
            </Link>
            <h2 className="text-lg font-semibold">Meldinger</h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Søk i samtaler..."
                className="pl-9 pr-9 h-9"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Conversation list */}
          <div className="flex-1 overflow-y-auto">
            <GroupedConversationList
              activeId={activeId}
              search={search}
            />
          </div>
        </div>

        {/* Center column — chat thread or empty state */}
        <div
          className={cn(
            "flex-1 min-w-0",
            !isConversationOpen && "hidden lg:flex"
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
}
```

**Step 2: Verify**

Run: `npm run dev`
- `/meldinger` — full conversation list, no avatar strip, "Tilbake" link visible
- `/meldinger/[id]` — conversation list on left (lg+), chat in center
- Resize to mobile — list/chat toggle works, no collapsed panel

**Step 3: Commit**

```
feat(messenger): three-column layout, remove collapsed avatar strip
```

---

### Task 3: Redesign Conversation List Rows

Add message previews, timestamps, and search filtering to the grouped conversation list.

**Files:**
- Modify: `src/components/messaging/grouped-conversation-list.tsx`

**Step 1: Update GroupedConversationList to accept search prop and improve row design**

Key changes:
- Add `search` prop for filtering
- Show last message preview + timestamp on each conversation row
- Bold name + preview when unread
- Active state with left border accent
- Filter conversations by search query (matches `otherName` or `jobTitle`)

Update the component props:
```tsx
export function GroupedConversationList({
  activeId,
  search = "",
  onSelect,
}: {
  activeId?: string;
  search?: string;
  onSelect?: () => void;
}) {
```

Add filtering logic after getting `grouped` from context:
```tsx
const filtered = search.trim()
  ? grouped
      .map((g) => ({
        ...g,
        conversations: g.conversations.filter(
          (c) =>
            c.otherName.toLowerCase().includes(search.toLowerCase()) ||
            g.jobTitle.toLowerCase().includes(search.toLowerCase())
        ),
      }))
      .filter((g) => g.conversations.length > 0)
  : grouped;
```

Use `filtered` instead of `grouped` for `activeJobs` / `finishedJobs`.

Improve the conversation row (inside `JobGroup`):
- Avatar (h-9 w-9) with initials fallback
- Name (bold if unread) + timestamp on the same line
- Last message preview below, single line truncated
- Unread count badge

Add empty search state:
```tsx
if (filtered.length === 0 && search.trim()) {
  return (
    <div className="py-12 text-center text-sm text-muted-foreground">
      Ingen treff for &ldquo;{search}&rdquo;
    </div>
  );
}
```

**Step 2: Verify**

- Conversation rows show avatar + name + preview + timestamp
- Unread conversations are bold
- Active conversation has left border accent
- Search filters conversations by name/job title
- Empty search state shows "Ingen treff"

**Step 3: Commit**

```
feat(messenger): conversation list with previews, timestamps, search
```

---

### Task 4: Redesign Conversation Page Header & Layout

Clean up the conversation page to work with the new three-column layout.

**Files:**
- Modify: `src/app/(dashboard)/meldinger/[id]/page.tsx:194-255`

**Step 1: Update the conversation page layout**

Key changes:
- Remove the `ArrowLeft` back button on desktop (conversation list is visible)
- Keep back button on mobile only (triggers navigation to `/meldinger`)
- Move context panel to a sheet on non-xl screens, triggered by an info icon in the header
- Clean up header: avatar + name + status + job title
- Pass `conversationId` and `bid` data to context panel for in-chat bidding (later tasks)

The page return JSX should be:
```tsx
return (
  <div className="flex h-full">
    {/* Chat column */}
    <div className="flex flex-1 min-w-0 flex-col">
      {/* Chat header */}
      <div className="flex items-center gap-3 border-b bg-background px-4 py-3">
        <Link
          href="/meldinger"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-muted transition-colors lg:hidden"
          aria-label="Tilbake til samtaler"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarImage src={otherAvatar ?? undefined} alt={otherName} />
          <AvatarFallback className="text-xs">
            {getInitials(otherName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{otherName}</p>
            {job && <StatusBadge status={job.status} />}
          </div>
          {job && (
            <p className="truncate text-xs text-muted-foreground">
              {job.title}
            </p>
          )}
        </div>
        {/* Context panel toggle for non-xl screens */}
        <Sheet>
          <SheetTrigger asChild>
            <button
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors xl:hidden"
              aria-label="Vis detaljer"
            >
              <Info className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 p-0 overflow-y-auto">
            <ConversationContextPanel {...contextData} />
          </SheetContent>
        </Sheet>
        <button
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors"
          aria-label="Flere valg"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <MessageThread
        conversationId={conversationId}
        initialMessages={messages}
        currentUserId={user.id}
        otherName={otherName}
        otherAvatar={otherAvatar}
      />

      <TypingIndicator conversationId={conversationId} />

      {/* Input */}
      <MessageInput conversationId={conversationId} />
    </div>

    {/* Context panel (desktop xl only) */}
    <div className="hidden w-72 shrink-0 border-l overflow-y-auto xl:block xl:w-80">
      <ConversationContextPanel {...contextData} />
    </div>
  </div>
);
```

Add imports for `Sheet`, `SheetContent`, `SheetTrigger`, `Info`.

**Step 2: Verify**

- On xl: three columns visible (list + chat + context)
- On lg: two columns (list + chat), info icon in header opens context as sheet
- On mobile: single column, back arrow visible, info icon opens context as bottom sheet

**Step 3: Commit**

```
feat(messenger): update conversation page for three-column layout
```

---

### Task 5: Redesign Empty State

Replace the current empty state with a cleaner design.

**Files:**
- Modify: `src/app/(dashboard)/meldinger/page.tsx`

**Step 1: Update empty state**

```tsx
import { MessageCircle } from "lucide-react";

export const metadata = {
  title: "Meldinger — Taskly",
};

export default function MeldingerPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted/60">
        <MessageCircle className="h-7 w-7 text-muted-foreground/60" />
      </div>
      <div className="text-center">
        <p className="font-semibold text-foreground">Ingen samtale valgt</p>
        <p className="mt-1 text-sm">Velg en samtale fra listen til venstre</p>
      </div>
    </div>
  );
}
```

Key change: Remove `hidden lg:flex` — the MessagingShell now handles responsive visibility.

**Step 2: Commit**

```
feat(messenger): cleaner empty state design
```

---

### Task 6: Create Bid Card Component

A rich message card that renders bid information inline in the chat thread.

**Files:**
- Create: `src/components/messaging/bid-card.tsx`

**Step 1: Create the bid card component**

The card renders differently based on:
- **Business view (sender):** Shows bid status, no action buttons
- **Consumer view (receiver, pending):** Shows Aksepter/Avslå buttons
- **Consumer view (receiver, decided):** Shows status badge, no buttons

```tsx
"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn, formatNOK } from "@/lib/utils";
import { acceptBid, rejectBid } from "@/lib/actions/bids";
import { Calendar, Loader2 } from "lucide-react";

type BidCardProps = {
  bidId: string;
  amount: number;
  estimatedDays: number | null;
  description: string | null;
  status: string; // "pending" | "accepted" | "rejected" | "withdrawn"
  isOwn: boolean; // true if current user sent the bid
  conversationId: string;
};

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Venter", className: "bg-amber-100 text-amber-800" },
  accepted: { label: "Akseptert", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Avslått", className: "bg-red-100 text-red-800" },
  withdrawn: { label: "Trukket", className: "bg-muted text-muted-foreground" },
};

export function BidCard({
  bidId,
  amount,
  estimatedDays,
  description,
  status,
  isOwn,
  conversationId,
}: BidCardProps) {
  const [isPending, startTransition] = useTransition();
  const config = statusConfig[status] ?? statusConfig.pending;

  function handleAccept() {
    startTransition(async () => {
      await acceptBid(bidId);
    });
  }

  function handleReject() {
    startTransition(async () => {
      await rejectBid(bidId);
    });
  }

  return (
    <div className="my-1 max-w-sm rounded-xl border bg-background p-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Anbud
        </p>
        <span
          className={cn(
            "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold",
            config.className
          )}
        >
          {config.label}
        </span>
      </div>

      {/* Amount */}
      <p className="mt-2 text-xl font-bold">{formatNOK(amount)}</p>

      {/* Estimated days */}
      {estimatedDays && (
        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          <span>Estimert {estimatedDays} dager</span>
        </div>
      )}

      {/* Description */}
      {description && (
        <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
          {description}
        </p>
      )}

      {/* Action buttons — only for consumer viewing a pending bid */}
      {!isOwn && status === "pending" && (
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={handleAccept}
            disabled={isPending}
            className="flex-1"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Aksepter"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReject}
            disabled={isPending}
            className="flex-1"
          >
            Avslå
          </Button>
        </div>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```
feat(messenger): create bid card component for in-chat bidding
```

---

### Task 7: Create System Message Component

A centered, muted message for system events (bid submitted, accepted, etc.).

**Files:**
- Create: `src/components/messaging/system-message.tsx`

**Step 1: Create the component**

```tsx
export function SystemMessage({ content, timestamp }: { content: string; timestamp: string }) {
  return (
    <div className="flex justify-center py-2">
      <div className="rounded-full bg-muted/60 px-3 py-1">
        <p className="text-xs text-muted-foreground">{content}</p>
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```
feat(messenger): create system message component
```

---

### Task 8: Integrate Bid Cards into Message Thread

Update the message thread to render bid cards and system messages using the new components.

**Files:**
- Modify: `src/components/messaging/message-thread.tsx`
- Modify: `src/app/(dashboard)/meldinger/[id]/page.tsx` (pass bid data)

**Step 1: Add a new message type "bid"**

Currently `message_type` is `"text"` or `"system"`. Add `"bid"` for bid card messages.

The bid card message content will be a JSON string with bid data:
```json
{
  "bidId": "uuid",
  "amount": 65000,
  "estimatedDays": 5,
  "description": "Vi kan starte..."
}
```

**Step 2: Update Message type**

In `message-thread.tsx`, update the `Message` type:
```tsx
export type Message = {
  id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  message_type: string; // "text" | "system" | "bid"
};
```

**Step 3: Update MessageThread to accept bid status**

Add a `bidStatus` prop to `MessageThread`:
```tsx
type MessageThreadProps = {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  otherName: string;
  otherAvatar: string | null;
  bidStatus?: string | null; // current bid status for rendering bid cards
};
```

**Step 4: Render bid cards in the thread**

In the message rendering logic, when `message_type === "bid"`, parse the content JSON and render `BidCard`:

```tsx
import { BidCard } from "./bid-card";
import { SystemMessage } from "./system-message";

// Inside the cluster rendering:
if (message.message_type === "bid") {
  try {
    const bidData = JSON.parse(message.content);
    return (
      <BidCard
        key={message.id}
        bidId={bidData.bidId}
        amount={bidData.amount}
        estimatedDays={bidData.estimatedDays}
        description={bidData.description}
        status={bidStatus ?? "pending"}
        isOwn={message.sender_id === currentUserId}
        conversationId={conversationId}
      />
    );
  } catch {
    // Fallback to text if JSON parse fails
  }
}

if (message.message_type === "system") {
  return (
    <SystemMessage
      key={message.id}
      content={message.content}
      timestamp={message.created_at}
    />
  );
}
```

**Step 5: Pass bidStatus from the conversation page**

In `src/app/(dashboard)/meldinger/[id]/page.tsx`, pass the bid status:
```tsx
<MessageThread
  conversationId={conversationId}
  initialMessages={messages}
  currentUserId={user.id}
  otherName={otherName}
  otherAvatar={otherAvatar}
  bidStatus={bid?.status ?? null}
/>
```

**Step 6: Verify**

- Existing text messages render normally
- System messages render centered with muted pill style
- Any bid-type messages render as rich cards
- Consumer sees accept/reject buttons on pending bid cards

**Step 7: Commit**

```
feat(messenger): integrate bid cards and system messages into thread
```

---

### Task 9: Create Inline Bid Form for Context Panel

Add a bid submission form to the context panel that businesses see when there's no existing bid.

**Files:**
- Create: `src/components/messaging/inline-bid-form.tsx`
- Modify: `src/components/messaging/conversation-context-panel.tsx`

**Step 1: Create the inline bid form**

```tsx
"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

type InlineBidFormProps = {
  conversationId: string;
  jobId: string;
  onSubmitted?: () => void;
};

export function InlineBidForm({ conversationId, jobId, onSubmitted }: InlineBidFormProps) {
  const [expanded, setExpanded] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!expanded) {
    return (
      <Button
        variant="default"
        className="w-full"
        onClick={() => setExpanded(true)}
      >
        Send anbud
      </Button>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const { submitBidFromChat } = await import("@/lib/actions/bids");
      const result = await submitBidFromChat({
        conversationId,
        jobId,
        amount: Number(amount),
        description,
        estimatedDays: estimatedDays ? Number(estimatedDays) : undefined,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Anbud sendt!");
      setExpanded(false);
      onSubmitted?.();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="bid-amount" className="text-xs">Beløp (kr) *</Label>
        <Input
          id="bid-amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="F.eks. 15000"
          min={1}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bid-desc" className="text-xs">Beskrivelse *</Label>
        <Textarea
          id="bid-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Beskriv hva du kan tilby..."
          className="min-h-20 resize-none text-sm"
          minLength={10}
          maxLength={1000}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bid-days" className="text-xs">Estimerte dager</Label>
        <Input
          id="bid-days"
          type="number"
          value={estimatedDays}
          onChange={(e) => setEstimatedDays(e.target.value)}
          placeholder="F.eks. 5"
          min={1}
          className="h-9"
        />
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setExpanded(false)}
          disabled={isPending}
          className="flex-1"
        >
          Avbryt
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending || !amount || !description}
          className="flex-1"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Send anbud"
          )}
        </Button>
      </div>
    </form>
  );
}
```

**Step 2: Update ConversationContextPanel**

Add props for `conversationId`, `jobId`, and `isBusiness` to the context panel. In the ANBUD section:

- If business with no bid: render `<InlineBidForm />`
- If business with pending bid: show amount + "Endre" / "Trekk" buttons
- If consumer with pending bid: show amount + "Aksepter" / "Avslå" buttons
- If bid decided: show amount + status badge (no buttons)

Add to `ContextProps`:
```tsx
conversationId: string;
jobId: string;
isBusiness: boolean;
```

**Step 3: Verify**

- Business opens conversation with no bid → sees "Send anbud" button
- Click expands form → fill in → submit → bid card appears in chat
- Business with existing bid → sees bid info + Endre/Trekk
- Consumer with pending bid → sees bid info + Aksepter/Avslå

**Step 4: Commit**

```
feat(messenger): inline bid form in context panel
```

---

### Task 10: Create `submitBidFromChat` Server Action

A new server action for submitting bids from within a conversation, which creates a bid AND inserts a bid-type message.

**Files:**
- Modify: `src/lib/actions/bids.ts`

**Step 1: Add the new action**

```tsx
export async function submitBidFromChat(input: {
  conversationId: string;
  jobId: string;
  amount: number;
  description: string;
  estimatedDays?: number;
}) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate with existing bidSchema
  const result = bidSchema.safeParse({
    amount: input.amount,
    description: input.description,
    estimated_days: input.estimatedDays,
  });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Get business for current user
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Verify job is open
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status")
    .eq("id", input.jobId)
    .single();
  if (!job || job.status !== "open") return { error: "Jobben er ikke lenger åpen" };

  // Check for existing bid
  const { data: existingBid } = await supabase
    .from("bids")
    .select("id")
    .eq("job_id", input.jobId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (existingBid) return { error: "Du har allerede lagt inn et anbud" };

  // Create bid
  const { data: bid, error: bidError } = await supabase
    .from("bids")
    .insert({
      job_id: input.jobId,
      business_id: business.id,
      amount: result.data.amount,
      description: result.data.description,
      estimated_days: result.data.estimated_days ?? null,
    })
    .select("id")
    .single();

  if (bidError || !bid) {
    console.error("submitBidFromChat error:", bidError);
    return { error: "Kunne ikke sende anbud. Prøv igjen." };
  }

  // Insert bid card message
  const bidCardContent = JSON.stringify({
    bidId: bid.id,
    amount: result.data.amount,
    estimatedDays: result.data.estimated_days ?? null,
    description: result.data.description,
  });

  await supabase.from("messages").insert({
    conversation_id: input.conversationId,
    sender_id: user.id,
    content: bidCardContent,
    message_type: "bid",
  });

  revalidatePath("/meldinger", "layout");
  return { success: true };
}
```

**Step 2: Update `acceptBid` and `rejectBid` to also insert system messages**

The existing `acceptBid` already inserts system messages (line 217-222 in bids.ts). Verify `rejectBid` does the same. If not, add:

```tsx
// In rejectBid, after updating bid status:
const { data: conv } = await supabase
  .from("conversations")
  .select("id")
  .eq("job_id", bid.job_id)
  .eq("business_id", bid.business_id)
  .maybeSingle();

if (conv) {
  await supabase.from("messages").insert({
    conversation_id: conv.id,
    sender_id: user.id,
    content: "Anbud avslått",
    message_type: "system",
  });
}
```

**Step 3: Verify**

- Business submits bid from context panel → bid card appears in chat
- Consumer accepts → system message "Anbud akseptert" appears
- Consumer rejects → system message "Anbud avslått" appears

**Step 4: Commit**

```
feat(messenger): submitBidFromChat action with bid card messages
```

---

### Task 11: Update Realtime Provider for Bid Messages

Make sure the realtime provider handles `message_type: "bid"` correctly — it should update the conversation list and trigger re-renders.

**Files:**
- Modify: `src/components/messaging/realtime-messenger-provider.tsx`

**Step 1: No structural changes needed**

The current provider already handles all message INSERTs generically (lines 121-226). When a `bid` or `system` message is inserted, it will:
- Add to `activeMessages` if in active conversation ✓
- Update `lastMessage` in conversation list ✓
- Update `unreadTotal` ✓

However, for bid messages, the `lastMessage` preview should show "Nytt anbud" instead of the raw JSON. Update the conversation update logic:

In the `setConversations` callback (around line 164), update the `lastMessage` field:

```tsx
const previewContent =
  msg.message_type === "bid"
    ? "Nytt anbud sendt"
    : msg.message_type === "system"
      ? msg.content
      : msg.content;

return {
  ...conv,
  lastMessage: previewContent,
  lastMessageAt: msg.created_at,
  // ...
};
```

Also update `getConversations()` in `src/lib/actions/messages.ts` to do the same preview logic when fetching the last message:

```tsx
// After fetching lastMsg (line ~224):
const lastMessagePreview =
  lastMsg?.message_type === "bid"
    ? "Nytt anbud sendt"
    : lastMsg?.content ?? null;
```

**Step 2: Commit**

```
feat(messenger): handle bid message previews in realtime provider
```

---

### Task 12: Final Polish & Responsive Testing

Verify the full flow works end-to-end across breakpoints.

**Files:**
- Various touch-ups

**Step 1: Test the full flow**

Run: `npm run dev`

1. **Desktop xl (1280px+):** Three columns — list + chat + context panel
2. **Desktop lg (1024-1279px):** Two columns — list + chat, info icon for context
3. **Tablet md (768-1023px):** Single column — list → chat, context via sheet
4. **Mobile sm (<768px):** Same as tablet

Test business flow:
1. Navigate to `/meldinger` → see conversation list
2. Click a conversation → chat opens
3. Context panel shows job info + "Send anbud" button
4. Click "Send anbud" → form expands
5. Submit → bid card appears in chat
6. Context panel updates to show bid status

Test consumer flow:
1. Open conversation with a pending bid
2. Bid card visible in chat with Aksepter/Avslå
3. Click Aksepter → card updates, system message appears

**Step 2: Run lint**

```bash
npm run lint
```

Fix any new errors introduced by the changes.

**Step 3: Run build**

```bash
npm run build
```

Fix any type errors.

**Step 4: Commit**

```
feat(messenger): polish and responsive verification
```

---

## Task Dependency Graph

```
Task 1 (Hide sidebar) → Task 2 (Messaging shell)
Task 2 → Task 3 (Conversation list)
Task 2 → Task 4 (Conversation page)
Task 2 → Task 5 (Empty state)
Task 6 (Bid card) → Task 8 (Integrate into thread)
Task 7 (System message) → Task 8
Task 8 → Task 9 (Inline bid form)
Task 9 → Task 10 (Server action)
Task 10 → Task 11 (Realtime updates)
Task 11 → Task 12 (Polish)
```

Parallel tracks:
- **Track A (layout):** Tasks 1 → 2 → 3, 4, 5 (can parallelize 3/4/5)
- **Track B (bidding):** Tasks 6, 7 → 8 → 9 → 10 → 11
- **Final:** Task 12

Track A and Track B can start in parallel since they touch different files.
