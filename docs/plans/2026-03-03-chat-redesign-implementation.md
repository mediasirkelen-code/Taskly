# Chat Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the messaging system into a three-column Chat Hub with grouped conversations, context panel, system messages, and entry points from all relevant pages.

**Architecture:** Replace the current two-page messaging route (`/meldinger` list + `/meldinger/[id]` thread) with a single unified three-column layout. Add `message_type` column to messages table for system events. Add `startConversation` server action for pre-bid messaging. Modify `submitBid` to return conversation ID and redirect to chat.

**Tech Stack:** Next.js 16 App Router, React 19, Supabase Postgres, Tailwind CSS, shadcn/ui, Zod, Supabase Realtime

---

### Task 1: Database migration — add message_type column

**Files:**
- Create: `supabase/migrations/00008_message_type.sql`

**Step 1: Write the migration**

```sql
-- Add message type to distinguish text messages from system events
ALTER TABLE messages ADD COLUMN message_type TEXT NOT NULL DEFAULT 'text'
  CHECK (message_type IN ('text', 'system'));
```

**Step 2: Apply the migration**

Run: `npx supabase db push` or apply via Supabase dashboard.

**Step 3: Commit**

```bash
git add supabase/migrations/00008_message_type.sql
git commit -m "feat(db): add message_type column to messages table"
```

---

### Task 2: Server action — startConversation

**Files:**
- Modify: `src/lib/actions/messages.ts`

**Step 1: Add the startConversation action**

Add this function to `src/lib/actions/messages.ts` after the existing `sendMessage` function:

```typescript
export async function startConversation(jobId: string): Promise<{
  conversationId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Get the business for this user
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Get the job to find the consumer
  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.consumer_id === user.id) return { error: "Du kan ikke sende melding til deg selv" };

  // Check for existing conversation
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", jobId)
    .eq("consumer_id", job.consumer_id)
    .eq("business_id", business.id)
    .maybeSingle();

  if (existing) return { conversationId: existing.id };

  // Create new conversation
  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      job_id: jobId,
      consumer_id: job.consumer_id,
      business_id: business.id,
    })
    .select("id")
    .single();

  if (error) {
    console.error("startConversation error:", error);
    return { error: "Kunne ikke opprette samtale" };
  }

  revalidatePath("/meldinger");
  return { conversationId: conv.id };
}
```

**Step 2: Commit**

```bash
git add src/lib/actions/messages.ts
git commit -m "feat: add startConversation server action for pre-bid messaging"
```

---

### Task 3: Modify submitBid to return conversationId

**Files:**
- Modify: `src/lib/actions/bids.ts`

**Step 1: Update submitBid return type and conversation creation**

Change the conversation creation block (lines 71-90) and return to include conversationId:

```typescript
// In submitBid, replace lines 71-95 with:

  // Auto-create conversation and insert system message
  let conversationId: string | null = null;
  try {
    const { data: existingConv } = await supabase
      .from("conversations")
      .select("id")
      .eq("job_id", jobId)
      .eq("consumer_id", job.consumer_id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (existingConv) {
      conversationId = existingConv.id;
    } else {
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          job_id: jobId,
          consumer_id: job.consumer_id,
          business_id: business.id,
        })
        .select("id")
        .single();
      conversationId = newConv?.id ?? null;
    }

    // Insert system message about the new bid
    if (conversationId) {
      const amount = result.data.amount;
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: `Nytt anbud lagt inn: ${amount.toLocaleString("nb-NO")} kr`,
        message_type: "system",
      });
    }
  } catch (convError) {
    console.error("Auto-create conversation error:", convError);
  }

  revalidatePath(`/finn-jobber/${jobId}`);
  revalidatePath("/mine-anbud");
  revalidatePath("/meldinger");
  revalidatePath("/dashboard");
  return { success: true, conversationId };
```

**Step 2: Commit**

```bash
git add src/lib/actions/bids.ts
git commit -m "feat: submitBid returns conversationId and creates system message"
```

---

### Task 4: Update BidDialog to redirect to chat after submission

**Files:**
- Modify: `src/components/jobs/bid-dialog.tsx`

**Step 1: Add redirect on success**

```typescript
// Add import at top:
import { useRouter } from "next/navigation";

// Inside BidDialog component, add:
const router = useRouter();

// Replace the startTransition callback:
startTransition(async () => {
  const result = await submitBid(jobId, formData);
  if (result.error) {
    setError(result.error);
    return;
  }
  toast.success("Anbud sendt!");
  onOpenChange(false);
  // Navigate to conversation
  if (result.conversationId) {
    router.push(`/meldinger/${result.conversationId}`);
  }
});
```

**Step 2: Commit**

```bash
git add src/components/jobs/bid-dialog.tsx
git commit -m "feat: redirect to chat after submitting bid"
```

---

### Task 5: Add "Still sporsmal" button to job detail page

**Files:**
- Create: `src/app/(dashboard)/finn-jobber/[id]/ask-question-button.tsx`
- Modify: `src/app/(dashboard)/finn-jobber/[id]/page.tsx`

**Step 1: Create the AskQuestionButton client component**

```typescript
// src/app/(dashboard)/finn-jobber/[id]/ask-question-button.tsx
"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { startConversation } from "@/lib/actions/messages";
import { toast } from "sonner";

export function AskQuestionButton({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    startTransition(async () => {
      const result = await startConversation(jobId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.conversationId) {
        router.push(`/meldinger/${result.conversationId}`);
      }
    });
  }

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={isPending}
      className="w-full"
    >
      {isPending ? "Oppretter samtale..." : "Still sporsmal"}
    </Button>
  );
}
```

**Step 2: Add AskQuestionButton to job detail page**

In `src/app/(dashboard)/finn-jobber/[id]/page.tsx`, after the existing bid section (around line 294-299), add the button. Find the section where `JobDetailBidSection` is rendered and add above it:

```typescript
// Import at top:
import { AskQuestionButton } from "./ask-question-button";

// In the sidebar card, after <Separator /> and before the bid/own-job conditional:
// Add this before the isOwnJob ternary (line 266):

{isOwnJob ? (
  <p className="text-sm text-muted-foreground text-center py-2">
    Dette er ditt eget oppdrag
  </p>
) : existingBid ? (
  <div className="space-y-3">
    {/* existing bid display - keep as is */}
    ...
    {/* Add "Send melding" link to conversation */}
  </div>
) : (
  <div className="space-y-2">
    <JobDetailBidSection jobId={job.id} jobTitle={job.title} />
    <AskQuestionButton jobId={job.id} />
  </div>
)}
```

The key change: wrap `JobDetailBidSection` and `AskQuestionButton` in a `div` with `space-y-2` so they stack vertically.

Also: when `existingBid` exists, add a link to the conversation. Fetch the conversation ID for the existing bid:

```typescript
// After existingBid fetch (around line 90), add:
let existingConversationId: string | null = null;
if (existingBid || true) {
  const { data: conv } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  existingConversationId = conv?.id ?? null;
}
```

Then in the `existingBid` section, add a "Gaa til samtale" link:

```tsx
{existingConversationId && (
  <Button variant="outline" asChild className="w-full">
    <Link href={`/meldinger/${existingConversationId}`}>
      Gaa til samtale
    </Link>
  </Button>
)}
```

**Step 3: Commit**

```bash
git add src/app/(dashboard)/finn-jobber/[id]/ask-question-button.tsx src/app/(dashboard)/finn-jobber/[id]/page.tsx
git commit -m "feat: add 'Still sporsmal' and 'Gaa til samtale' buttons on job page"
```

---

### Task 6: Add "Send melding" button to consumer's bid list (mine-jobber/[id])

**Files:**
- Modify: `src/app/(dashboard)/mine-jobber/[id]/page.tsx`

**Step 1: Fetch conversation IDs for each bid's business**

After the bids fetch (line 57), fetch conversations for this job:

```typescript
// After bids fetch, add:
const { data: jobConversations } = await supabase
  .from("conversations")
  .select("id, business_id")
  .eq("job_id", id);

// Create a map: business_id -> conversation_id
const conversationMap = new Map<string, string>();
(jobConversations ?? []).forEach((c) => {
  conversationMap.set(c.business_id, c.id);
});
```

**Step 2: Add "Send melding" link on each bid card**

Inside the bid card rendering (around line 251, after `<BidActions>`), add:

```tsx
// Get the conversation ID for this business
const convId = conversationMap.get(biz.id);

// After <BidActions bidId={bid.id} status={bid.status} />:
{convId && (
  <Button variant="outline" size="sm" asChild>
    <Link href={`/meldinger/${convId}`}>Send melding</Link>
  </Button>
)}
```

Add `import { Button } from "@/components/ui/button"` if not already imported (it's not — add it).

**Step 3: Commit**

```bash
git add src/app/(dashboard)/mine-jobber/[id]/page.tsx
git commit -m "feat: add 'Send melding' button on each bid card for consumer"
```

---

### Task 7: Add conversation link on mine-anbud bid cards

**Files:**
- Modify: `src/app/(dashboard)/mine-anbud/page.tsx`

**Step 1: Fetch conversations for the business**

After the bids query (around line 59), add:

```typescript
// Fetch all conversations for this business
const { data: bizConversations } = await supabase
  .from("conversations")
  .select("id, job_id")
  .eq("business_id", business.id);

const convByJob = new Map<string, string>();
(bizConversations ?? []).forEach((c) => {
  convByJob.set(c.job_id, c.id);
});
```

**Step 2: Add "Gaa til samtale" link on each bid card**

Inside the bid card rendering, after the WithdrawButton section (line 153-155), add:

```tsx
{(() => {
  const convId = convByJob.get(jobs.id);
  return convId ? (
    <Link
      href={`/meldinger/${convId}`}
      className="text-xs text-primary hover:underline"
    >
      Gaa til samtale
    </Link>
  ) : null;
})()}
```

**Step 3: Commit**

```bash
git add src/app/(dashboard)/mine-anbud/page.tsx
git commit -m "feat: add conversation link on mine-anbud bid cards"
```

---

### Task 8: Update sidebar with unread message count

**Files:**
- Modify: `src/app/(dashboard)/layout.tsx`
- Modify: `src/components/dashboard/dashboard-sidebar.tsx`
- Modify: `src/components/dashboard/consumer-sidebar.tsx`

**Step 1: Fetch unread message count in layout**

In `src/app/(dashboard)/layout.tsx`, after the unread notification count fetch (line 41-45), add:

```typescript
// Fetch unread message count
let unreadMessageCount = 0;
if (profile.role === "business") {
  // Will be set after business fetch below
} else {
  const { data: consumerConvs } = await supabase
    .from("conversations")
    .select("id")
    .eq("consumer_id", user.id);

  if (consumerConvs && consumerConvs.length > 0) {
    const convIds = consumerConvs.map((c) => c.id);
    const { count } = await supabase
      .from("messages")
      .select("*", { count: "exact", head: true })
      .in("conversation_id", convIds)
      .eq("is_read", false)
      .neq("sender_id", user.id);
    unreadMessageCount = count ?? 0;
  }
}
```

For the business path (inside the `if (profile.role === "business")` block, after business is fetched):

```typescript
// Fetch business unread messages
const { data: bizConvs } = await supabase
  .from("conversations")
  .select("id")
  .eq("business_id", business.id);

if (bizConvs && bizConvs.length > 0) {
  const convIds = bizConvs.map((c) => c.id);
  const { count: msgCount } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .in("conversation_id", convIds)
    .eq("is_read", false)
    .neq("sender_id", user.id);
  unreadMessageCount = msgCount ?? 0;
}
```

**Step 2: Pass unreadMessageCount to sidebars**

Update props for both sidebars:

```typescript
// DashboardSidebar:
<DashboardSidebar
  business={businessProfile}
  recentActivity={recentActivity}
  unreadCount={unreadCount ?? 0}
  unreadMessageCount={unreadMessageCount}
/>

// ConsumerSidebar:
<ConsumerSidebar
  profile={{...}}
  unreadCount={unreadCount ?? 0}
  unreadMessageCount={unreadMessageCount}
/>
```

**Step 3: Update sidebar components to show message badge**

In `src/components/dashboard/dashboard-sidebar.tsx`:

```typescript
// Add unreadMessageCount to props
export function DashboardSidebar({
  business,
  recentActivity,
  unreadCount = 0,
  unreadMessageCount = 0,
}: {
  business: BusinessProfile;
  recentActivity: ActivityItem[];
  unreadCount?: number;
  unreadMessageCount?: number;
}) {
  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/finn-jobber", label: "Finn jobber", icon: FileText },
    { href: "/mine-anbud", label: "Mine anbud", icon: Gavel },
    { href: "/meldinger", label: "Meldinger", icon: MessageSquare, badge: unreadMessageCount },
    { href: "/varsler", label: "Varsler", icon: Bell, badge: unreadCount },
  ];
```

Same pattern for `consumer-sidebar.tsx`:

```typescript
export function ConsumerSidebar({
  profile,
  unreadCount = 0,
  unreadMessageCount = 0,
}: {
  profile: ConsumerProfile;
  unreadCount?: number;
  unreadMessageCount?: number;
}) {
  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Oversikt", icon: LayoutDashboard },
    { href: "/mine-jobber", label: "Mine jobber", icon: Briefcase },
    { href: "/opprett-jobb", label: "Legg ut jobb", icon: PlusCircle },
    { href: "/meldinger", label: "Meldinger", icon: MessageSquare, badge: unreadMessageCount },
    { href: "/varsler", label: "Varsler", icon: Bell, badge: unreadCount },
    { href: "/profil", label: "Profil", icon: User },
  ];
```

**Step 4: Commit**

```bash
git add src/app/(dashboard)/layout.tsx src/components/dashboard/dashboard-sidebar.tsx src/components/dashboard/consumer-sidebar.tsx
git commit -m "feat: show unread message count badge in sidebar"
```

---

### Task 9: Update getConversations to return grouped data with job status

**Files:**
- Modify: `src/lib/actions/messages.ts`

**Step 1: Update ConversationItem type and getConversations**

Replace the `ConversationItem` type and `getConversations` function:

```typescript
export type ConversationItem = {
  id: string;
  jobTitle: string;
  jobId: string;
  jobStatus: string;
  otherName: string;
  otherAvatar: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

export type GroupedConversations = {
  jobId: string;
  jobTitle: string;
  jobStatus: string;
  conversations: ConversationItem[];
};

export async function getConversations(): Promise<{
  data?: ConversationItem[];
  grouped?: GroupedConversations[];
  error?: string;
}> {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Check if user is a business
  const { data: business } = await supabase
    .from("businesses")
    .select("id, profile_id")
    .eq("profile_id", user.id)
    .single();

  const isBusiness = !!business;

  // Fetch conversations with joins
  const { data: conversations, error } = await supabase
    .from("conversations")
    .select(
      `
      id, job_id, consumer_id, business_id, last_message_at, created_at,
      jobs(id, title, status),
      profiles!conversations_consumer_id_fkey(full_name, avatar_url),
      businesses!conversations_business_id_fkey(profile_id, company_name, profiles(full_name, avatar_url))
    `
    )
    .or(
      isBusiness
        ? `business_id.eq.${business.id}`
        : `consumer_id.eq.${user.id}`
    )
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("getConversations error:", error);
    return { error: "Kunne ikke hente samtaler" };
  }

  // Build the result with last message and unread counts
  const items: ConversationItem[] = await Promise.all(
    (conversations ?? []).map(async (conv) => {
      const jobs = conv.jobs as unknown as { id: string; title: string; status: string } | null;
      const consumerProfile = conv.profiles as unknown as {
        full_name: string | null;
        avatar_url: string | null;
      } | null;
      const businessData = conv.businesses as unknown as {
        profile_id: string;
        company_name: string;
        profiles: { full_name: string | null; avatar_url: string | null } | null;
      } | null;

      let otherName: string;
      let otherAvatar: string | null;

      if (isBusiness) {
        otherName = consumerProfile?.full_name ?? "Ukjent bruker";
        otherAvatar = consumerProfile?.avatar_url ?? null;
      } else {
        otherName = businessData?.company_name ?? "Ukjent bedrift";
        otherAvatar = businessData?.profiles?.avatar_url ?? null;
      }

      // Fetch last message
      const { data: lastMsg } = await supabase
        .from("messages")
        .select("content, created_at, message_type")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      // Fetch unread count
      const { count: unreadCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", conv.id)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      return {
        id: conv.id,
        jobTitle: jobs?.title ?? "Ukjent oppdrag",
        jobId: jobs?.id ?? "",
        jobStatus: jobs?.status ?? "open",
        otherName,
        otherAvatar,
        lastMessage: lastMsg?.content ?? null,
        lastMessageAt: lastMsg?.created_at ?? conv.last_message_at ?? conv.created_at,
        unreadCount: unreadCount ?? 0,
      };
    })
  );

  // Group by job
  const jobMap = new Map<string, GroupedConversations>();
  for (const item of items) {
    const existing = jobMap.get(item.jobId);
    if (existing) {
      existing.conversations.push(item);
    } else {
      jobMap.set(item.jobId, {
        jobId: item.jobId,
        jobTitle: item.jobTitle,
        jobStatus: item.jobStatus,
        conversations: [item],
      });
    }
  }

  const grouped = Array.from(jobMap.values());

  return { data: items, grouped };
}
```

**Step 2: Commit**

```bash
git add src/lib/actions/messages.ts
git commit -m "feat: getConversations returns grouped data with job status"
```

---

### Task 10: Build the three-column messaging layout

**Files:**
- Rewrite: `src/app/(dashboard)/meldinger/page.tsx`
- Create: `src/app/(dashboard)/meldinger/layout.tsx`

**Step 1: Create the messaging layout**

```typescript
// src/app/(dashboard)/meldinger/layout.tsx
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getConversations } from "@/lib/actions/messages";
import { MessagingShell } from "@/components/messaging/messaging-shell";

export default async function MessagingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createDashboardClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { grouped, error } = await getConversations();

  return (
    <MessagingShell grouped={grouped ?? []} error={error ?? null}>
      {children}
    </MessagingShell>
  );
}
```

**Step 2: Simplify the meldinger page (shown when no conversation selected)**

```typescript
// src/app/(dashboard)/meldinger/page.tsx
export const metadata = {
  title: "Meldinger — Taskly",
};

export default function MeldingerPage() {
  return (
    <div className="hidden lg:flex h-full items-center justify-center text-muted-foreground">
      <p className="text-sm">Velg en samtale for aa begynne</p>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/(dashboard)/meldinger/layout.tsx src/app/(dashboard)/meldinger/page.tsx
git commit -m "feat: add messaging layout with three-column shell"
```

---

### Task 11: Build MessagingShell component (three-column container)

**Files:**
- Create: `src/components/messaging/messaging-shell.tsx`

**Step 1: Create the MessagingShell**

```typescript
// src/components/messaging/messaging-shell.tsx
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { GroupedConversationList } from "./grouped-conversation-list";
import { cn } from "@/lib/utils";
import type { GroupedConversations } from "@/lib/actions/messages";

export function MessagingShell({
  grouped,
  error,
  children,
}: {
  grouped: GroupedConversations[];
  error: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isConversationOpen = pathname !== "/meldinger";
  const activeId = pathname.startsWith("/meldinger/")
    ? pathname.split("/meldinger/")[1]
    : undefined;

  if (error) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Kunne ikke laste meldinger</h3>
        <p className="mt-1 text-sm text-muted-foreground">Prov igjen senere.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] rounded-xl border overflow-hidden">
      {/* Left column: conversation list */}
      <div
        className={cn(
          "w-full shrink-0 border-r overflow-y-auto lg:w-72 xl:w-80",
          isConversationOpen && "hidden lg:block"
        )}
      >
        <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
          <h2 className="text-lg font-semibold">Meldinger</h2>
        </div>
        <GroupedConversationList grouped={grouped} activeId={activeId} />
      </div>

      {/* Center column: chat thread (rendered by children/page) */}
      <div
        className={cn(
          "flex-1 min-w-0",
          !isConversationOpen && "hidden lg:block"
        )}
      >
        {children}
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/messaging/messaging-shell.tsx
git commit -m "feat: create MessagingShell three-column container"
```

---

### Task 12: Build GroupedConversationList component

**Files:**
- Create: `src/components/messaging/grouped-conversation-list.tsx`

**Step 1: Create the component**

```typescript
// src/components/messaging/grouped-conversation-list.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { GroupedConversations } from "@/lib/actions/messages";

function formatTimeAgo(dateStr: string | null): string {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "Naa";
  if (diffMinutes < 60) return `${diffMinutes}m`;
  if (diffHours < 24) return `${diffHours}t`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "short",
  });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

const ACTIVE_STATUSES = ["open", "in_progress"];

export function GroupedConversationList({
  grouped,
  activeId,
}: {
  grouped: GroupedConversations[];
  activeId?: string;
}) {
  // Split into active and finished
  const activeJobs = grouped.filter((g) => ACTIVE_STATUSES.includes(g.jobStatus));
  const finishedJobs = grouped.filter((g) => !ACTIVE_STATUSES.includes(g.jobStatus));

  if (grouped.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Ingen samtaler ennaa
      </div>
    );
  }

  return (
    <div>
      {activeJobs.map((group) => (
        <JobGroup key={group.jobId} group={group} activeId={activeId} defaultOpen />
      ))}
      {finishedJobs.length > 0 && (
        <div>
          {finishedJobs.map((group) => (
            <JobGroup key={group.jobId} group={group} activeId={activeId} defaultOpen={false} />
          ))}
        </div>
      )}
    </div>
  );
}

function JobGroup({
  group,
  activeId,
  defaultOpen,
}: {
  group: GroupedConversations;
  activeId?: string;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const totalUnread = group.conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-muted/50 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-muted-foreground">{open ? "v" : ">"}</span>
          <span className="truncate font-medium">{group.jobTitle}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            ({group.conversations.length})
          </span>
        </span>
        {totalUnread > 0 && (
          <Badge className="shrink-0 text-[10px] px-1.5 py-0">
            {totalUnread}
          </Badge>
        )}
      </button>

      {open && (
        <div>
          {group.conversations.map((conv) => {
            const isActive = activeId === conv.id;
            const hasUnread = conv.unreadCount > 0;

            return (
              <Link
                key={conv.id}
                href={`/meldinger/${conv.id}`}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 pl-8 transition-colors hover:bg-sand-50",
                  isActive && "bg-sand-100"
                )}
              >
                <Avatar size="sm" className="shrink-0">
                  <AvatarImage src={conv.otherAvatar ?? undefined} alt={conv.otherName} />
                  <AvatarFallback className="text-[10px]">
                    {getInitials(conv.otherName)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        hasUnread ? "font-bold" : "font-medium"
                      )}
                    >
                      {conv.otherName}
                    </span>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {formatTimeAgo(conv.lastMessageAt)}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "truncate text-xs",
                      hasUnread ? "font-medium text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {conv.lastMessage ?? "Ingen meldinger ennaa"}
                  </p>
                </div>

                {hasUnread && (
                  <Badge className="shrink-0 text-[10px] px-1.5 py-0">
                    {conv.unreadCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/messaging/grouped-conversation-list.tsx
git commit -m "feat: create GroupedConversationList with collapsible job groups"
```

---

### Task 13: Rewrite conversation page for three-column layout

**Files:**
- Modify: `src/app/(dashboard)/meldinger/[id]/page.tsx`

**Step 1: Rewrite the page to render chat + context panel**

The page no longer needs its own header or border (that comes from MessagingShell). It renders the chat thread + context panel side by side.

```typescript
// src/app/(dashboard)/meldinger/[id]/page.tsx
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MessageThread } from "@/components/messaging/message-thread";
import { MessageInput } from "@/components/messaging/message-input";
import { ConversationContextPanel } from "@/components/messaging/conversation-context-panel";
import type { Message } from "@/components/messaging/message-thread";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: conversationId } = await params;
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch conversation with related data
  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      `
      id, job_id, consumer_id, business_id,
      jobs(id, title, description, city, budget_min, budget_max, status, category_id, categories(name)),
      profiles!conversations_consumer_id_fkey(id, full_name, avatar_url, created_at),
      businesses!conversations_business_id_fkey(id, profile_id, company_name, avg_rating, total_reviews, is_verified, profiles(id, full_name, avatar_url))
    `
    )
    .eq("id", conversationId)
    .single();

  if (!conversation) notFound();

  const job = conversation.jobs as unknown as {
    id: string;
    title: string;
    description: string | null;
    city: string | null;
    budget_min: number | null;
    budget_max: number | null;
    status: string;
    category_id: string | null;
    categories: { name: string } | null;
  } | null;

  const consumerProfile = conversation.profiles as unknown as {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
  } | null;

  const businessData = conversation.businesses as unknown as {
    id: string;
    profile_id: string;
    company_name: string;
    avg_rating: number;
    total_reviews: number;
    is_verified: boolean;
    profiles: {
      id: string;
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  } | null;

  const isBusiness = businessData?.profile_id === user.id;
  const isConsumer = conversation.consumer_id === user.id;

  if (!isBusiness && !isConsumer) {
    redirect("/meldinger");
  }

  // Determine other party
  const otherName = isBusiness
    ? (consumerProfile?.full_name ?? "Ukjent bruker")
    : (businessData?.company_name ?? "Ukjent bedrift");
  const otherAvatar = isBusiness
    ? (consumerProfile?.avatar_url ?? null)
    : (businessData?.profiles?.avatar_url ?? null);

  // Fetch bid for this conversation
  const { data: bid } = businessData
    ? await supabase
        .from("bids")
        .select("id, amount, description, estimated_days, status")
        .eq("job_id", conversation.job_id)
        .eq("business_id", businessData.id)
        .maybeSingle()
    : { data: null };

  // Fetch messages
  const { data: messagesData } = await supabase
    .from("messages")
    .select("id, sender_id, content, is_read, created_at, message_type")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  const messages: Message[] = (messagesData ?? []).map((m) => ({
    id: m.id,
    sender_id: m.sender_id,
    content: m.content,
    is_read: m.is_read,
    created_at: m.created_at,
    message_type: (m as Record<string, unknown>).message_type as string ?? "text",
  }));

  // Context data for the right panel
  const contextData = {
    job: job
      ? {
          id: job.id,
          title: job.title,
          description: job.description,
          city: job.city,
          budgetMin: job.budget_min,
          budgetMax: job.budget_max,
          status: job.status,
          categoryName: job.categories?.name ?? null,
        }
      : null,
    bid: bid
      ? {
          amount: Number(bid.amount),
          estimatedDays: bid.estimated_days,
          description: bid.description,
          status: bid.status,
        }
      : null,
    otherParty: {
      name: otherName,
      avatar: otherAvatar,
      isBusiness: !isBusiness, // from current user's perspective, other party is business if current is consumer
      rating: !isBusiness ? (businessData?.avg_rating ?? 0) : 0,
      totalReviews: !isBusiness ? (businessData?.total_reviews ?? 0) : 0,
      isVerified: !isBusiness ? (businessData?.is_verified ?? false) : false,
      profileUrl: !isBusiness && businessData
        ? `/bedrift/${businessData.id}`
        : null,
    },
  };

  return (
    <div className="flex h-full">
      {/* Chat column */}
      <div className="flex flex-1 min-w-0 flex-col">
        {/* Chat header */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="shrink-0 lg:hidden"
          >
            <Link href="/meldinger">Tilbake</Link>
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{otherName}</p>
            {job && (
              <p className="truncate text-xs text-muted-foreground">
                {job.title}
              </p>
            )}
          </div>
        </div>

        {/* Messages */}
        <MessageThread
          conversationId={conversationId}
          initialMessages={messages}
          currentUserId={user.id}
          otherName={otherName}
          otherAvatar={otherAvatar}
        />

        {/* Input */}
        <MessageInput conversationId={conversationId} />
      </div>

      {/* Context panel (desktop only) */}
      <div className="hidden w-72 shrink-0 border-l overflow-y-auto xl:block xl:w-80">
        <ConversationContextPanel {...contextData} />
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/app/(dashboard)/meldinger/[id]/page.tsx
git commit -m "feat: rewrite conversation page with chat + context panel layout"
```

---

### Task 14: Build ConversationContextPanel component

**Files:**
- Create: `src/components/messaging/conversation-context-panel.tsx`

**Step 1: Create the component**

```typescript
// src/components/messaging/conversation-context-panel.tsx
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

type ContextProps = {
  job: {
    id: string;
    title: string;
    description: string | null;
    city: string | null;
    budgetMin: number | null;
    budgetMax: number | null;
    status: string;
    categoryName: string | null;
  } | null;
  bid: {
    amount: number;
    estimatedDays: number | null;
    description: string | null;
    status: string;
  } | null;
  otherParty: {
    name: string;
    avatar: string | null;
    isBusiness: boolean;
    rating: number;
    totalReviews: number;
    isVerified: boolean;
    profileUrl: string | null;
  };
};

const statusLabel: Record<string, string> = {
  open: "Aktiv",
  in_progress: "I gang",
  completed: "Fullfort",
  cancelled: "Kansellert",
  pending: "Venter",
  accepted: "Akseptert",
  rejected: "Avslatt",
  withdrawn: "Trukket",
};

function formatBudget(min: number | null, max: number | null): string {
  const fmt = (n: number) => n.toLocaleString("nb-NO", { maximumFractionDigits: 0 });
  if (min && max) return `${fmt(min)} - ${fmt(max)} kr`;
  if (max) return `Inntil ${fmt(max)} kr`;
  if (min) return `Fra ${fmt(min)} kr`;
  return "Ikke oppgitt";
}

export function ConversationContextPanel({ job, bid, otherParty }: ContextProps) {
  return (
    <div className="p-4 space-y-5 text-sm">
      {/* Job section */}
      {job && (
        <div className="space-y-2">
          <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
            Jobb
          </h3>
          <p className="font-semibold">{job.title}</p>
          {job.categoryName && (
            <p className="text-muted-foreground">Kategori: {job.categoryName}</p>
          )}
          <p className="text-muted-foreground">
            Status: {statusLabel[job.status] ?? job.status}
          </p>
          <p className="text-muted-foreground">
            Budsjett: {formatBudget(job.budgetMin, job.budgetMax)}
          </p>
          {job.city && (
            <p className="text-muted-foreground">Sted: {job.city}</p>
          )}
          <Link
            href={`/finn-jobber/${job.id}`}
            className="text-xs text-primary hover:underline"
          >
            Se full jobb
          </Link>
        </div>
      )}

      <Separator />

      {/* Bid section */}
      {bid && (
        <>
          <div className="space-y-2">
            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
              Anbud
            </h3>
            <p className="font-semibold">
              {bid.amount.toLocaleString("nb-NO")} kr
            </p>
            {bid.estimatedDays && (
              <p className="text-muted-foreground">
                Estimert: {bid.estimatedDays} dager
              </p>
            )}
            {bid.description && (
              <p className="text-muted-foreground line-clamp-3">
                {bid.description}
              </p>
            )}
            <p className="text-muted-foreground">
              Status: {statusLabel[bid.status] ?? bid.status}
            </p>
          </div>
          <Separator />
        </>
      )}

      {/* Other party section */}
      <div className="space-y-2">
        <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
          {otherParty.isBusiness ? "Bedrift" : "Oppdragsgiver"}
        </h3>
        <p className="font-semibold">{otherParty.name}</p>
        {otherParty.isBusiness && otherParty.rating > 0 && (
          <p className="text-muted-foreground">
            {otherParty.rating.toFixed(1)} ({otherParty.totalReviews} vurderinger)
          </p>
        )}
        {otherParty.isBusiness && otherParty.isVerified && (
          <p className="text-muted-foreground">Verifisert</p>
        )}
        {otherParty.profileUrl && (
          <Link
            href={otherParty.profileUrl}
            className="text-xs text-primary hover:underline"
          >
            Se profil
          </Link>
        )}
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/messaging/conversation-context-panel.tsx
git commit -m "feat: create ConversationContextPanel for job/bid/profile details"
```

---

### Task 15: Update MessageThread to render system messages

**Files:**
- Modify: `src/components/messaging/message-thread.tsx`

**Step 1: Update the Message type to include message_type**

```typescript
export type Message = {
  id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  message_type?: string;
};
```

**Step 2: Add system message rendering**

Inside the `dayMessages.map()` callback, before the existing message rendering, add a check for system messages:

```typescript
{dayMessages.map((msg) => {
  const isOwn = msg.sender_id === currentUserId;

  // System message rendering
  if (msg.message_type === "system") {
    return (
      <div key={msg.id} className="mb-3 flex justify-center">
        <div className="rounded-lg bg-muted/60 px-4 py-2 text-center">
          <p className="text-xs text-muted-foreground">{msg.content}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground/70">
            {formatTime(msg.created_at)}
          </p>
        </div>
      </div>
    );
  }

  // Regular message rendering (existing code)
  return (
    <div
      key={msg.id}
      // ... rest of existing code
    >
      ...
    </div>
  );
})}
```

**Step 3: Update the Realtime subscription to include message_type**

The realtime subscription already gets the full new row, so `message_type` will be included automatically. No change needed there.

**Step 4: Commit**

```bash
git add src/components/messaging/message-thread.tsx
git commit -m "feat: render system messages as centered info cards in thread"
```

---

### Task 16: Add system messages for bid accepted and job completed

**Files:**
- Modify: `src/lib/actions/bids.ts` (acceptBid function)

**Step 1: Add system message when bid is accepted**

In the `acceptBid` function, after the bid is accepted and job status updated (around line 179), add:

```typescript
  // Send system message to the conversation
  try {
    const { data: conv } = await supabase
      .from("conversations")
      .select("id")
      .eq("job_id", bid.job_id)
      .eq("business_id", (await supabase.from("bids").select("business_id").eq("id", bidId).single()).data?.business_id)
      .maybeSingle();

    if (conv) {
      await supabase.from("messages").insert({
        conversation_id: conv.id,
        sender_id: user.id,
        content: "Anbud akseptert",
        message_type: "system",
      });
    }
  } catch (sysErr) {
    console.error("System message error:", sysErr);
  }
```

Simpler approach — fetch business_id from the bid we already have:

```typescript
  // Send system message
  try {
    const { data: bidForConv } = await supabase
      .from("bids")
      .select("business_id")
      .eq("id", bidId)
      .single();

    if (bidForConv) {
      const { data: conv } = await supabase
        .from("conversations")
        .select("id")
        .eq("job_id", bid.job_id)
        .eq("business_id", bidForConv.business_id)
        .maybeSingle();

      if (conv) {
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender_id: user.id,
          content: "Anbud akseptert",
          message_type: "system",
        });
      }
    }
  } catch (sysErr) {
    console.error("System message error:", sysErr);
  }
```

**Step 2: Commit**

```bash
git add src/lib/actions/bids.ts
git commit -m "feat: send system message when bid is accepted"
```

---

### Task 17: Wire up notification clicks to conversation

**Files:**
- Check and modify the varsler page to ensure message notifications link to `/meldinger/[conversationId]`

This depends on how the notification `data` JSONB field stores the conversation ID. The `notify_new_message()` trigger in the migration should already store this. Check the trigger:

In the trigger function `notify_new_message()`, ensure the `data` column stores `{"conversation_id": "..."}`. If it does, the varsler page just needs to render links correctly.

If the trigger already stores conversation_id in data, update the varsler page to render notification clicks as links to `/meldinger/{data.conversation_id}` for notifications of type `message`.

**Step 1: Check the trigger and update if needed**

Read `supabase/migrations/00001_initial_schema.sql` lines around the `notify_new_message` function to see what data is stored. Based on the exploration, the trigger stores data with conversation_id. Ensure the varsler page links to it.

**Step 2: Commit if changes made**

```bash
git add -A
git commit -m "feat: link message notifications to conversation"
```

---

### Task 18: Clean up old ConversationList component

**Files:**
- Delete or keep: `src/components/messaging/conversation-list.tsx`

The old `ConversationList` component is no longer used since we replaced it with `GroupedConversationList`. Either delete it or leave it (YAGNI says delete).

**Step 1: Remove the old component**

```bash
rm src/components/messaging/conversation-list.tsx
```

**Step 2: Verify no imports remain**

Search for any remaining imports of `ConversationList` from the old file and remove them.

**Step 3: Commit**

```bash
git add -A
git commit -m "chore: remove old ConversationList component"
```

---

### Task 19: Visual polish and testing

**Files:**
- All modified components

**Step 1: Run the dev server**

```bash
npm run dev
```

**Step 2: Test flows**

1. Business: Go to `/finn-jobber/[id]`, click "Still sporsmal", verify redirect to `/meldinger/[id]`
2. Business: Submit bid, verify redirect to chat with system message
3. Consumer: Go to `/mine-jobber/[id]`, click "Send melding" on a bid card
4. Both: Verify three-column layout on desktop, stacked on mobile
5. Both: Verify grouped conversations collapse/expand
6. Both: Verify context panel shows correct job/bid/profile data
7. Both: Verify sidebar shows unread message count
8. Both: Verify realtime messages still work

**Step 3: Fix any visual issues found during testing**

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: chat redesign — three-column layout, grouped conversations, context panel, entry points"
```
