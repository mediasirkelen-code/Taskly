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

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("nb-NO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const dateOnly = date.toDateString();
  if (dateOnly === today.toDateString()) return "I dag";
  if (dateOnly === yesterday.toDateString()) return "I g\u00e5r";

  return date.toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "long",
    year: "numeric",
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

function groupMessagesByDate(messages: Message[]): Map<string, Message[]> {
  const groups = new Map<string, Message[]>();
  for (const msg of messages) {
    const dateKey = new Date(msg.created_at).toDateString();
    const existing = groups.get(dateKey);
    if (existing) {
      existing.push(msg);
    } else {
      groups.set(dateKey, [msg]);
    }
  }
  return groups;
}

type MessageCluster = {
  senderId: string;
  messages: Message[];
  isOwn: boolean;
};

function clusterMessages(messages: Message[], currentUserId: string): MessageCluster[] {
  const clusters: MessageCluster[] = [];
  for (const msg of messages) {
    if (msg.message_type === "system") {
      // System messages are their own cluster
      clusters.push({ senderId: msg.sender_id, messages: [msg], isOwn: false });
      continue;
    }
    const last = clusters[clusters.length - 1];
    const timeDiff = last && last.messages.length > 0
      ? new Date(msg.created_at).getTime() - new Date(last.messages[last.messages.length - 1].created_at).getTime()
      : Infinity;
    if (last && last.senderId === msg.sender_id && timeDiff < 2 * 60 * 1000 && last.messages[0].message_type !== "system") {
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

  // Auto-scroll to bottom (scoped to container, not the whole page)
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [activeMessages]);

  const messages = activeMessages.length > 0 ? activeMessages : initialMessages;
  const dateGroups = groupMessagesByDate(messages);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto bg-sand-100/40 px-4 py-4"
    >
      {messages.length === 0 && (
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Ingen meldinger enn&aring;. Send den f&oslash;rste meldingen!
          </p>
        </div>
      )}

      {Array.from(dateGroups.entries()).map(([dateKey, dayMessages]) => {
        const clusters = clusterMessages(dayMessages, currentUserId);

        return (
          <div key={dateKey}>
            {/* Date separator */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-muted-foreground">
                {formatDateLabel(dayMessages[0].created_at)}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Clusters for this day */}
            {clusters.map((cluster, clusterIdx) => {
              const isSystemCluster = cluster.messages[0].message_type === "system";

              // System messages render as their own centered cluster
              if (isSystemCluster) {
                const msg = cluster.messages[0];
                return (
                  <div
                    key={msg.id}
                    className="mb-6 flex justify-center motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
                  >
                    <div className="rounded-lg bg-muted/60 px-4 py-2 text-center">
                      <p className="text-xs text-muted-foreground">{msg.content}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground/70">
                        {formatTime(msg.created_at)}
                      </p>
                    </div>
                  </div>
                );
              }

              const lastMsgInCluster = cluster.messages[cluster.messages.length - 1];

              return (
                <div
                  key={`cluster-${clusterIdx}-${cluster.messages[0].id}`}
                  className={cn(
                    "mb-6",
                    cluster.isOwn ? "flex flex-col items-end" : "flex flex-col items-start"
                  )}
                >
                  {/* Sender label */}
                  <p
                    className={cn(
                      "mb-1 text-xs font-medium text-muted-foreground",
                      cluster.isOwn ? "text-right" : "text-left",
                      !cluster.isOwn && "ml-10"
                    )}
                  >
                    {cluster.isOwn ? "Du" : otherName}
                  </p>

                  {/* Messages in cluster */}
                  {cluster.messages.map((msg, msgIdx) => {
                    const isLast = msgIdx === cluster.messages.length - 1;

                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          isLast ? "" : "mb-1",
                          "flex items-end gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200",
                          cluster.isOwn ? "justify-end" : "justify-start"
                        )}
                      >
                        {/* Avatar or spacer for received messages */}
                        {!cluster.isOwn && (
                          isLast ? (
                            <Avatar size="sm" className="shrink-0">
                              <AvatarImage
                                src={otherAvatar ?? undefined}
                                alt={otherName}
                              />
                              <AvatarFallback className="text-[10px]">
                                {getInitials(otherName)}
                              </AvatarFallback>
                            </Avatar>
                          ) : (
                            <div className="w-8 shrink-0" />
                          )
                        )}

                        {/* Message bubble */}
                        <div
                          className={cn(
                            "max-w-[75%] rounded-2xl px-3.5 py-2 shadow-sm",
                            cluster.isOwn
                              ? cn(
                                  "bg-primary text-primary-foreground",
                                  isLast && "rounded-br-md"
                                )
                              : cn(
                                  "bg-sand-100 text-foreground",
                                  isLast && "rounded-bl-md"
                                )
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm">
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Timestamp after last message in cluster */}
                  <p
                    className={cn(
                      "mt-1 text-[10px] text-muted-foreground",
                      cluster.isOwn ? "text-right" : "text-left ml-10"
                    )}
                  >
                    {formatTime(lastMsgInCluster.created_at)}
                  </p>
                </div>
              );
            })}
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}
