"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, CheckCheck, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { markAsRead } from "@/lib/actions/messages";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
import { BidCard } from "./bid-card";
import { BidSummaryCard } from "./bid-summary-card";
import { SystemMessage } from "./system-message";

export type Message = {
  id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  message_type: string;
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
  if (dateOnly === yesterday.toDateString()) return "I går";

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

/** Single message bubble with hover actions */
function MessageBubble({
  msg,
  isOwn,
  isLast,
  otherName,
  otherAvatar,
}: {
  msg: Message;
  isOwn: boolean;
  isLast: boolean;
  otherName: string;
  otherAvatar: string | null;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [msg.content]);

  return (
    <div
      className={cn(
        "group relative flex items-end gap-2",
        isLast ? "" : "mb-1",
        isOwn ? "justify-end" : "justify-start",
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300"
      )}
    >
      {/* Avatar or spacer for received messages */}
      {!isOwn && (
        isLast ? (
          <Avatar size="sm" className="shrink-0 ring-2 ring-white shadow-sm">
            <AvatarImage src={otherAvatar ?? undefined} alt={otherName} />
            <AvatarFallback className="text-[10px]">
              {getInitials(otherName)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="w-8 shrink-0" />
        )
      )}

      {/* Hover action (copy) — appears on opposite side of bubble */}
      <button
        onClick={handleCopy}
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-md border border-navy-100 text-dim opacity-0 transition-all duration-150 hover:text-ink hover:scale-110 group-hover:opacity-100 focus:opacity-100",
          isOwn ? "order-first" : "order-last"
        )}
        aria-label="Kopier melding"
      >
        {copied ? (
          <Check className="h-3 w-3 text-navy-600" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>

      {/* Message bubble */}
      <div
        className={cn(
          "max-w-[70%] rounded-2xl px-3.5 py-2.5 transition-shadow duration-150",
          isOwn
            ? cn(
                "bg-navy-600 text-white shadow-md shadow-navy-950/10",
                isLast ? "rounded-br-sm" : ""
              )
            : cn(
                "bg-navy-100 text-ink shadow-sm",
                isLast ? "rounded-bl-sm" : ""
              ),
          "group-hover:shadow-lg"
        )}
      >
        <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed">
          {msg.content}
        </p>
      </div>
    </div>
  );
}

export function MessageThread({
  conversationId,
  initialMessages,
  currentUserId,
  otherName,
  otherAvatar,
  bidStatus,
}: {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  otherName: string;
  otherAvatar: string | null;
  bidStatus?: string | null;
}) {
  const { activeMessages, setActiveConversation } = useRealtimeMessenger();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveConversation(conversationId, initialMessages);
    markAsRead(conversationId);
    return () => {
      setActiveConversation(null);
    };
  }, [conversationId, initialMessages, setActiveConversation]);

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
      className="flex-1 overflow-y-auto bg-white px-4 py-4"
    >
      {messages.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-3">
          {/* Illustrated chat bubbles */}
          <div className="relative w-28 h-24">
            <div className="absolute left-0 top-1 flex h-10 w-16 items-center justify-center rounded-2xl rounded-bl-sm bg-navy-100/50">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-dim/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-dim/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-dim/30" />
              </div>
            </div>
            <div className="absolute right-0 bottom-1 flex h-10 w-16 items-center justify-center rounded-2xl rounded-br-sm bg-navy-600/10">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-navy-600/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-navy-600/30" />
                <span className="h-1.5 w-1.5 rounded-full bg-navy-600/30" />
              </div>
            </div>
          </div>
          <div className="text-center">
            <p className="font-medium text-ink">Ingen meldinger enda</p>
            <p className="mt-0.5 text-sm text-dim">
              Send den første meldingen til {otherName}.
            </p>
          </div>
        </div>
      )}

      {Array.from(dateGroups.entries()).map(([dateKey, dayMessages]) => {
        const clusters = clusterMessages(dayMessages, currentUserId);

        return (
          <div key={dateKey}>
            {/* Date separator — pill badge style */}
            <div className="my-6 flex items-center justify-center">
              <span className="rounded-full bg-navy-100/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-dim shadow-sm">
                {formatDateLabel(dayMessages[0].created_at)}
              </span>
            </div>

            {/* Clusters */}
            {clusters.map((cluster, clusterIdx) => {
              const firstMsg = cluster.messages[0];

              if (firstMsg.message_type === "system") {
                return (
                  <SystemMessage
                    key={firstMsg.id}
                    content={firstMsg.content}
                    timestamp={firstMsg.created_at}
                  />
                );
              }

              if (firstMsg.message_type === "bid_summary") {
                try {
                  const summaryData = JSON.parse(firstMsg.content);
                  return (
                    <div
                      key={firstMsg.id}
                      className={cn(
                        "mb-3",
                        firstMsg.sender_id === currentUserId
                          ? "flex justify-end"
                          : "flex justify-start"
                      )}
                    >
                      <BidSummaryCard data={summaryData} />
                    </div>
                  );
                } catch {
                  // Fallback to text rendering
                }
              }

              if (firstMsg.message_type === "bid") {
                try {
                  const bidData = JSON.parse(firstMsg.content);
                  return (
                    <div
                      key={firstMsg.id}
                      className={cn(
                        "mb-5",
                        firstMsg.sender_id === currentUserId
                          ? "flex justify-end"
                          : "flex justify-start"
                      )}
                    >
                      <BidCard
                        bidId={bidData.bidId}
                        amount={bidData.amount}
                        estimatedDays={bidData.estimatedDays}
                        description={bidData.description}
                        status={bidStatus ?? "pending"}
                        isOwn={firstMsg.sender_id === currentUserId}
                        conversationId={conversationId}
                        partCategoryName={bidData.partCategoryName}
                      />
                    </div>
                  );
                } catch {
                  // Fallback to text if JSON parse fails
                }
              }

              const lastMsgInCluster = cluster.messages[cluster.messages.length - 1];

              return (
                <div
                  key={`cluster-${clusterIdx}-${cluster.messages[0].id}`}
                  className={cn(
                    "mb-5",
                    cluster.isOwn ? "flex flex-col items-end" : "flex flex-col items-start"
                  )}
                >
                  {/* Sender label */}
                  <p
                    className={cn(
                      "mb-1.5 text-[11px] font-semibold tracking-wide text-dim/80",
                      cluster.isOwn ? "text-right pr-1" : "text-left",
                      !cluster.isOwn && "ml-10"
                    )}
                  >
                    {cluster.isOwn ? "Du" : otherName}
                  </p>

                  {/* Messages in cluster */}
                  {cluster.messages.map((msg, msgIdx) => {
                    const isLast = msgIdx === cluster.messages.length - 1;
                    return (
                      <MessageBubble
                        key={msg.id}
                        msg={msg}
                        isOwn={cluster.isOwn}
                        isLast={isLast}
                        otherName={otherName}
                        otherAvatar={otherAvatar}
                      />
                    );
                  })}

                  {/* Timestamp + read receipt after last message */}
                  <div
                    className={cn(
                      "mt-1.5 flex items-center gap-1",
                      cluster.isOwn ? "justify-end pr-1" : "justify-start ml-10"
                    )}
                  >
                    <span className="text-[11px] text-dim/70">
                      {formatTime(lastMsgInCluster.created_at)}
                    </span>
                    {/* Read receipt for own messages */}
                    {cluster.isOwn && (
                      lastMsgInCluster.is_read ? (
                        <CheckCheck className="h-3.5 w-3.5 text-navy-500" />
                      ) : (
                        <Check className="h-3.5 w-3.5 text-dim/50" />
                      )
                    )}
                  </div>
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
