# Realtime Messenger Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace per-component Supabase Realtime subscriptions with a global RealtimeMessengerProvider that makes the entire messaging system live — conversation list, unread badges, message thread, sidebar badge, and typing indicators.

**Architecture:** A single React Context provider (`RealtimeMessengerProvider`) mounted at the dashboard layout level. It subscribes to one postgres_changes channel for message INSERTs (RLS-filtered) and one broadcast channel per active conversation for typing events. All messaging components consume live data from this context instead of server-refetched props.

**Tech Stack:** React 19 Context, Supabase Realtime (postgres_changes + Broadcast), Next.js App Router, TypeScript

**Design doc:** `docs/plans/2026-03-03-realtime-messenger-design.md`

---

## Task 1: Create RealtimeMessengerProvider

**Files:**
- Create: `src/components/messaging/realtime-messenger-provider.tsx`

**Step 1: Create the provider file**

```tsx
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { markAsRead, getConversations } from "@/lib/actions/messages";
import type {
  ConversationItem,
  GroupedConversations,
} from "@/lib/actions/messages";
import type { Message } from "@/components/messaging/message-thread";
import type { RealtimeChannel } from "@supabase/supabase-js";

type TypingUser = { name: string; timeoutId: ReturnType<typeof setTimeout> };

type RealtimeMessengerContextType = {
  conversations: ConversationItem[];
  grouped: GroupedConversations[];
  activeMessages: Message[];
  unreadTotal: number;
  typingUsers: Map<string, TypingUser>;
  setActiveConversation: (
    id: string | null,
    initialMessages?: Message[]
  ) => void;
  hydrateConversations: (items: ConversationItem[]) => void;
  sendTypingEvent: (conversationId: string) => void;
};

const RealtimeMessengerContext =
  createContext<RealtimeMessengerContextType | null>(null);

export function useRealtimeMessenger() {
  const ctx = useContext(RealtimeMessengerContext);
  if (!ctx)
    throw new Error(
      "useRealtimeMessenger must be used within RealtimeMessengerProvider"
    );
  return ctx;
}

export function useRealtimeMessengerOptional() {
  return useContext(RealtimeMessengerContext);
}

function deriveGrouped(
  conversations: ConversationItem[]
): GroupedConversations[] {
  const jobMap = new Map<string, GroupedConversations>();
  for (const item of conversations) {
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
  return Array.from(jobMap.values());
}

export function RealtimeMessengerProvider({
  userId,
  userName,
  initialUnreadTotal,
  children,
}: {
  userId: string;
  userName: string;
  initialUnreadTotal: number;
  children: React.ReactNode;
}) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [activeMessages, setActiveMessages] = useState<Message[]>([]);
  const [unreadTotal, setUnreadTotal] = useState(initialUnreadTotal);
  const [typingUsers, setTypingUsers] = useState<Map<string, TypingUser>>(
    new Map()
  );

  const activeConversationIdRef = useRef(activeConversationId);
  activeConversationIdRef.current = activeConversationId;

  const conversationsRef = useRef(conversations);
  conversationsRef.current = conversations;

  const lastTypingSentRef = useRef<number>(0);
  const typingChannelRef = useRef<RealtimeChannel | null>(null);

  const supabase = useMemo(() => createClient(), []);

  // === Postgres Changes subscription: all message INSERTs (RLS-filtered) ===
  useEffect(() => {
    const channel = supabase
      .channel("global-messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new as {
            id: string;
            conversation_id: string;
            sender_id: string;
            content: string;
            is_read: boolean;
            created_at: string;
            message_type: string;
          };

          const asMessage: Message = {
            id: msg.id,
            sender_id: msg.sender_id,
            content: msg.content,
            is_read: msg.is_read,
            created_at: msg.created_at,
            message_type: msg.message_type ?? "text",
          };

          // 1. Add to activeMessages if in active conversation
          if (msg.conversation_id === activeConversationIdRef.current) {
            setActiveMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [...prev, asMessage];
            });

            // Mark as read if from other party
            if (msg.sender_id !== userId) {
              markAsRead(msg.conversation_id);
            }
          }

          // 2. Update conversation list
          setConversations((prev) => {
            const isKnown = prev.some((c) => c.id === msg.conversation_id);

            if (!isKnown) {
              // Unknown conversation — refetch full list
              getConversations().then((result) => {
                if (result.data) setConversations(result.data);
              });
              return prev;
            }

            const updated = prev.map((conv) => {
              if (conv.id !== msg.conversation_id) return conv;

              const isActive =
                msg.conversation_id === activeConversationIdRef.current;
              const isFromOther = msg.sender_id !== userId;

              return {
                ...conv,
                lastMessage: msg.content,
                lastMessageAt: msg.created_at,
                unreadCount:
                  isActive || !isFromOther
                    ? conv.unreadCount
                    : conv.unreadCount + 1,
              };
            });

            // Re-sort by lastMessageAt descending
            return [...updated].sort((a, b) => {
              const aTime = a.lastMessageAt
                ? new Date(a.lastMessageAt).getTime()
                : 0;
              const bTime = b.lastMessageAt
                ? new Date(b.lastMessageAt).getTime()
                : 0;
              return bTime - aTime;
            });
          });

          // 3. Update unread total
          if (
            msg.sender_id !== userId &&
            msg.conversation_id !== activeConversationIdRef.current
          ) {
            setUnreadTotal((prev) => prev + 1);
          }

          // 4. Clear typing indicator for this conversation
          setTypingUsers((prev) => {
            if (!prev.has(msg.conversation_id)) return prev;
            const next = new Map(prev);
            const existing = next.get(msg.conversation_id);
            if (existing) clearTimeout(existing.timeoutId);
            next.delete(msg.conversation_id);
            return next;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId]);

  // === Broadcast subscription: typing events for active conversation ===
  useEffect(() => {
    if (!activeConversationId) {
      typingChannelRef.current = null;
      return;
    }

    const channel = supabase
      .channel(`typing:${activeConversationId}`)
      .on("broadcast", { event: "typing" }, (payload) => {
        const { userId: typingUserId, name } = payload.payload as {
          userId: string;
          name: string;
        };
        if (typingUserId === userId) return;

        const convId = activeConversationId;

        setTypingUsers((prev) => {
          const next = new Map(prev);
          const existing = next.get(convId);
          if (existing) clearTimeout(existing.timeoutId);

          const timeoutId = setTimeout(() => {
            setTypingUsers((p) => {
              const n = new Map(p);
              n.delete(convId);
              return n;
            });
          }, 3000);

          next.set(convId, { name, timeoutId });
          return next;
        });
      })
      .subscribe();

    typingChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      typingChannelRef.current = null;
    };
  }, [supabase, activeConversationId, userId]);

  // === Context methods ===
  const setActiveConversation = useCallback(
    (id: string | null, initialMessages?: Message[]) => {
      setActiveConversationId(id);
      if (initialMessages) {
        setActiveMessages(initialMessages);
      } else if (!id) {
        setActiveMessages([]);
      }

      // Reset unread count for activated conversation
      if (id) {
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== id) return conv;
            setUnreadTotal((t) => Math.max(0, t - conv.unreadCount));
            return { ...conv, unreadCount: 0 };
          })
        );
      }
    },
    []
  );

  const hydrateConversations = useCallback((items: ConversationItem[]) => {
    setConversations(items);
  }, []);

  const sendTypingEvent = useCallback(
    (conversationId: string) => {
      const now = Date.now();
      if (now - lastTypingSentRef.current < 2000) return;
      lastTypingSentRef.current = now;

      if (typingChannelRef.current) {
        typingChannelRef.current.send({
          type: "broadcast",
          event: "typing",
          payload: { userId, name: userName },
        });
      }
    },
    [userId, userName]
  );

  const grouped = useMemo(() => deriveGrouped(conversations), [conversations]);

  const value: RealtimeMessengerContextType = {
    conversations,
    grouped,
    activeMessages,
    unreadTotal,
    typingUsers,
    setActiveConversation,
    hydrateConversations,
    sendTypingEvent,
  };

  return (
    <RealtimeMessengerContext.Provider value={value}>
      {children}
    </RealtimeMessengerContext.Provider>
  );
}
```

**Step 2: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 3: Commit**

```bash
git add src/components/messaging/realtime-messenger-provider.tsx
git commit -m "feat(messaging): create RealtimeMessengerProvider with global subscriptions"
```

---

## Task 2: Mount provider in dashboard layout

**Files:**
- Modify: `src/app/(dashboard)/layout.tsx`

The provider must wrap the entire dashboard so both the sidebar (for unread badge) and messaging pages (for conversations/messages) can consume the context.

**Step 1: Import and wrap with provider**

In `src/app/(dashboard)/layout.tsx`:

1. Add import at top:
```tsx
import { RealtimeMessengerProvider } from "@/components/messaging/realtime-messenger-provider";
```

2. Wrap the return JSX. Change the return statement from:
```tsx
return (
  <div className="mx-auto px-4 py-6 sm:px-6 lg:px-8" style={{ maxWidth: "80%" }}>
    ...
  </div>
);
```
to:
```tsx
return (
  <RealtimeMessengerProvider
    userId={user.id}
    userName={profile.full_name ?? "Bruker"}
    initialUnreadTotal={unreadMessageCount}
  >
    <div className="mx-auto px-4 py-6 sm:px-6 lg:px-8" style={{ maxWidth: "80%" }}>
      ...everything as before...
    </div>
  </RealtimeMessengerProvider>
);
```

Note: `unreadMessageCount` is already computed in both the business and consumer branches. We need to hoist it to a variable accessible before the return. Currently it's computed inside the `if (profile.role === "business")` and `else` blocks. Either:
- Declare `let unreadMessageCount = 0;` before the if/else and assign inside each branch
- Or keep the current structure and pass the value from whichever branch ran

The current code already has `unreadMessageCount` computed in each branch. We need to lift it out. Add `let unreadMessageCount = 0;` before the `if (profile.role === "business")` block, and in each branch assign to it (removing the inner `let`).

**Step 2: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 3: Commit**

```bash
git add src/app/\(dashboard\)/layout.tsx
git commit -m "feat(messaging): mount RealtimeMessengerProvider in dashboard layout"
```

---

## Task 3: Update sidebar components to use live unread count

**Files:**
- Modify: `src/components/dashboard/dashboard-sidebar.tsx`
- Modify: `src/components/dashboard/consumer-sidebar.tsx`

Both sidebars currently receive `unreadMessageCount` as a server-fetched prop. Update them to ALSO read from the realtime context, preferring the live value when available.

**Step 1: Update DashboardSidebar**

In `src/components/dashboard/dashboard-sidebar.tsx`:

1. Add import:
```tsx
import { useRealtimeMessengerOptional } from "@/components/messaging/realtime-messenger-provider";
```

2. Inside the component function, before the navItems array:
```tsx
const realtime = useRealtimeMessengerOptional();
const liveUnreadMessages = realtime?.unreadTotal ?? unreadMessageCount;
```

3. Change the Meldinger nav item badge from `unreadMessageCount` to `liveUnreadMessages`:
```tsx
{ href: "/meldinger", label: "Meldinger", icon: MessageSquare, badge: liveUnreadMessages },
```

**Step 2: Update ConsumerSidebar**

Same pattern in `src/components/dashboard/consumer-sidebar.tsx`:

1. Add import:
```tsx
import { useRealtimeMessengerOptional } from "@/components/messaging/realtime-messenger-provider";
```

2. Inside the component, before navItems:
```tsx
const realtime = useRealtimeMessengerOptional();
const liveUnreadMessages = realtime?.unreadTotal ?? unreadMessageCount;
```

3. Change badge to `liveUnreadMessages`.

**Step 3: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 4: Commit**

```bash
git add src/components/dashboard/dashboard-sidebar.tsx src/components/dashboard/consumer-sidebar.tsx
git commit -m "feat(messaging): sidebar reads live unread count from realtime context"
```

---

## Task 4: Hydrate conversation list from meldinger layout

**Files:**
- Modify: `src/app/(dashboard)/meldinger/layout.tsx`

The meldinger layout fetches conversations server-side. It should hydrate the provider with this data so the conversation list starts populated.

**Step 1: Create a hydration client component**

Add a small client component inline or in a separate file. The simplest approach: create `src/components/messaging/conversations-hydrator.tsx`:

```tsx
"use client";

import { useEffect } from "react";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
import type { ConversationItem } from "@/lib/actions/messages";

export function ConversationsHydrator({
  conversations,
}: {
  conversations: ConversationItem[];
}) {
  const { hydrateConversations } = useRealtimeMessenger();

  useEffect(() => {
    hydrateConversations(conversations);
  }, [conversations, hydrateConversations]);

  return null;
}
```

**Step 2: Update meldinger layout**

In `src/app/(dashboard)/meldinger/layout.tsx`:

```tsx
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getConversations } from "@/lib/actions/messages";
import { MessagingShell } from "@/components/messaging/messaging-shell";
import { ConversationsHydrator } from "@/components/messaging/conversations-hydrator";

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

  const { data, grouped, error } = await getConversations();

  return (
    <>
      <ConversationsHydrator conversations={data ?? []} />
      <MessagingShell error={error ?? null}>
        {children}
      </MessagingShell>
    </>
  );
}
```

Note: `MessagingShell` no longer receives `grouped` as a prop — it will read from context. We still pass `error` for the error state.

**Step 3: Verify build**

Run: `npx next build 2>&1 | head -30`
Expected: May fail because MessagingShell still expects `grouped` prop. That's fixed in Task 5.

**Step 4: Commit**

```bash
git add src/components/messaging/conversations-hydrator.tsx src/app/\(dashboard\)/meldinger/layout.tsx
git commit -m "feat(messaging): hydrate realtime context from server-fetched conversations"
```

---

## Task 5: Update MessagingShell + GroupedConversationList to use context

**Files:**
- Modify: `src/components/messaging/messaging-shell.tsx`
- Modify: `src/components/messaging/grouped-conversation-list.tsx`

**Step 1: Update MessagingShell**

Remove `grouped` prop. Read from context instead:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { GroupedConversationList } from "./grouped-conversation-list";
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
      <div
        className={cn(
          "w-full shrink-0 border-r overflow-y-auto lg:w-72 xl:w-80",
          isConversationOpen && "hidden lg:block"
        )}
      >
        <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
          <h2 className="text-lg font-semibold">Meldinger</h2>
        </div>
        <GroupedConversationList activeId={activeId} />
      </div>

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

**Step 2: Update GroupedConversationList**

Remove `grouped` prop. Read from context:

At the top, add import:
```tsx
import { useRealtimeMessenger } from "./realtime-messenger-provider";
```

Change the component signature from:
```tsx
export function GroupedConversationList({
  grouped,
  activeId,
}: {
  grouped: GroupedConversations[];
  activeId?: string;
}) {
```
to:
```tsx
export function GroupedConversationList({
  activeId,
}: {
  activeId?: string;
}) {
  const { grouped } = useRealtimeMessenger();
```

Remove the `GroupedConversations` import from `@/lib/actions/messages` (it's no longer needed as a prop type, but still used via the context return type). Actually, keep it — the `grouped` variable from context is typed as `GroupedConversations[]`.

**Step 3: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 4: Commit**

```bash
git add src/components/messaging/messaging-shell.tsx src/components/messaging/grouped-conversation-list.tsx
git commit -m "feat(messaging): conversation list reads from realtime context"
```

---

## Task 6: Update MessageThread to use context

**Files:**
- Modify: `src/components/messaging/message-thread.tsx`

Remove the local Supabase Realtime subscription. Read messages from context. Call `setActiveConversation` on mount.

**Step 1: Rewrite MessageThread**

Key changes:
1. Remove `createClient` import and the `postgres_changes` subscription useEffect
2. Import `useRealtimeMessenger`
3. On mount, call `setActiveConversation(conversationId, initialMessages)`
4. Read `activeMessages` from context instead of local state
5. Keep the auto-scroll and date grouping logic

```tsx
"use client";

import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { markAsRead } from "@/lib/actions/messages";
import { useRealtimeMessenger } from "./realtime-messenger-provider";

export type Message = {
  id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  message_type?: string;
};

// Keep formatTime, formatDateLabel, getInitials, groupMessagesByDate unchanged

export function MessageThread({
  conversationId,
  initialMessages,
  currentUserId,
  otherName,
  otherAvatar,
}: {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  otherName: string;
  otherAvatar: string | null;
}) {
  const { activeMessages, setActiveConversation } = useRealtimeMessenger();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Set active conversation + hydrate initial messages
  useEffect(() => {
    setActiveConversation(conversationId, initialMessages);
    markAsRead(conversationId);

    return () => {
      setActiveConversation(null);
    };
  }, [conversationId, initialMessages, setActiveConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages]);

  // Use context messages (falls back to initialMessages before hydration)
  const messages = activeMessages.length > 0 ? activeMessages : initialMessages;
  const dateGroups = groupMessagesByDate(messages);

  return (
    // ... same JSX as before, using `messages` variable ...
  );
}
```

Note: Keep ALL the helper functions (`formatTime`, `formatDateLabel`, `getInitials`, `groupMessagesByDate`) and the full JSX rendering exactly as they are now. Only change the state management and subscription.

**Step 2: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 3: Commit**

```bash
git add src/components/messaging/message-thread.tsx
git commit -m "feat(messaging): MessageThread uses realtime context instead of local subscription"
```

---

## Task 7: Create TypingIndicator component

**Files:**
- Create: `src/components/messaging/typing-indicator.tsx`
- Modify: `src/app/(dashboard)/meldinger/[id]/page.tsx` (add TypingIndicator below MessageThread)

**Step 1: Create TypingIndicator**

```tsx
"use client";

import { useRealtimeMessenger } from "./realtime-messenger-provider";

export function TypingIndicator({
  conversationId,
}: {
  conversationId: string;
}) {
  const { typingUsers } = useRealtimeMessenger();
  const typing = typingUsers.get(conversationId);

  if (!typing) return null;

  return (
    <div className="px-4 py-1">
      <p className="text-xs text-muted-foreground animate-pulse">
        {typing.name} skriver...
      </p>
    </div>
  );
}
```

**Step 2: Add TypingIndicator to conversation page**

In `src/app/(dashboard)/meldinger/[id]/page.tsx`, the page is a server component. The TypingIndicator is a client component that reads from context. Add it between MessageThread and MessageInput.

Import:
```tsx
import { TypingIndicator } from "@/components/messaging/typing-indicator";
```

In the JSX, between `<MessageThread ... />` and `<MessageInput ... />`:
```tsx
<TypingIndicator conversationId={conversationId} />
```

**Step 3: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 4: Commit**

```bash
git add src/components/messaging/typing-indicator.tsx src/app/\(dashboard\)/meldinger/\[id\]/page.tsx
git commit -m "feat(messaging): add typing indicator component"
```

---

## Task 8: Update MessageInput to send typing events

**Files:**
- Modify: `src/components/messaging/message-input.tsx`

**Step 1: Add typing event sending**

Import the hook:
```tsx
import { useRealtimeMessenger } from "./realtime-messenger-provider";
```

Inside the component, get `sendTypingEvent`:
```tsx
const { sendTypingEvent } = useRealtimeMessenger();
```

Update the `onChange` handler on the Textarea to also send typing events. Change:
```tsx
onChange={(e) => setContent(e.target.value)}
```
to:
```tsx
onChange={(e) => {
  setContent(e.target.value);
  if (e.target.value.trim()) {
    sendTypingEvent(conversationId);
  }
}}
```

The debouncing (max every 2 seconds) is handled inside the provider's `sendTypingEvent`.

**Step 2: Verify build**

Run: `npx next build 2>&1 | head -30`

**Step 3: Commit**

```bash
git add src/components/messaging/message-input.tsx
git commit -m "feat(messaging): MessageInput sends typing events via realtime context"
```

---

## Task 9: Build verification and cleanup

**Files:**
- Verify: All modified files compile correctly
- Check: No unused imports or dead code

**Step 1: Full build check**

Run: `npx next build`

Fix any TypeScript or build errors.

**Step 2: Verify no duplicate Supabase subscriptions**

Grep the codebase for leftover `postgres_changes` subscriptions in messaging components:

```bash
grep -rn "postgres_changes" src/components/messaging/
```

Expected: Only in `realtime-messenger-provider.tsx`. If found in `message-thread.tsx`, that code was not properly removed in Task 6.

**Step 3: Verify all messaging components use context**

Check that these patterns are gone:
- `message-thread.tsx` should NOT have `createClient` import or `.channel()` calls
- `messaging-shell.tsx` should NOT have `grouped` prop
- `grouped-conversation-list.tsx` should NOT receive `grouped` as prop

**Step 4: Commit any remaining fixes**

```bash
git add -A
git commit -m "chore(messaging): cleanup and build verification for realtime messenger"
```

---

## Summary of changes

| File | Change |
|------|--------|
| `realtime-messenger-provider.tsx` | NEW: Global context provider with Supabase subscriptions |
| `conversations-hydrator.tsx` | NEW: Client component to hydrate context from server data |
| `typing-indicator.tsx` | NEW: Shows "X skriver..." based on broadcast events |
| `layout.tsx` (dashboard) | MODIFIED: Wraps content with RealtimeMessengerProvider |
| `layout.tsx` (meldinger) | MODIFIED: Hydrates context, removed grouped prop from shell |
| `messaging-shell.tsx` | MODIFIED: Removed grouped prop, reads from context |
| `grouped-conversation-list.tsx` | MODIFIED: Reads from context instead of props |
| `message-thread.tsx` | MODIFIED: Removed local subscription, uses context |
| `message-input.tsx` | MODIFIED: Sends typing events on keystroke |
| `page.tsx` (conversation) | MODIFIED: Added TypingIndicator |
| `dashboard-sidebar.tsx` | MODIFIED: Reads live unread from context |
| `consumer-sidebar.tsx` | MODIFIED: Reads live unread from context |

### What updates live after this

| Component | What | Trigger |
|-----------|------|---------|
| Conversation list | Last message, time, unread badge, sort order | Message INSERT |
| MessageThread | New message bubble | INSERT in active conversation |
| Sidebar badge | Total unread count | INSERT + markAsRead |
| TypingIndicator | "Navn skriver..." | Broadcast event |
| New conversation | Appears in list | Message in unknown conversation_id |

### What does NOT update live (YAGNI)

- Context panel (job/bid status)
- Online status
- Read receipts ("sett")
