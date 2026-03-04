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

  // === Re-fetch conversations on window focus (picks up name/avatar changes) ===
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        getConversations().then((result) => {
          if (result.data) setConversations(result.data);
        });
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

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

              const previewContent =
                msg.message_type === "bid"
                  ? "Nytt anbud sendt"
                  : msg.content;

              return {
                ...conv,
                lastMessage: previewContent,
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
