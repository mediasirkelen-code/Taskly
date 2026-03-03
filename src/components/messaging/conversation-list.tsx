"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ConversationItem = {
  id: string;
  jobTitle: string;
  jobId: string;
  otherName: string;
  otherAvatar: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

function formatTimeAgo(dateStr: string | null): string {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "N\u00e5";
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

export function ConversationList({
  conversations,
  activeId,
}: {
  conversations: ConversationItem[];
  activeId?: string;
}) {
  if (conversations.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Ingen samtaler enn\u00e5
      </div>
    );
  }

  return (
    <Card className="divide-y p-0">
      {conversations.map((conv) => {
        const isActive = activeId === conv.id;
        const hasUnread = conv.unreadCount > 0;

        return (
          <Link
            key={conv.id}
            href={`/meldinger/${conv.id}`}
            className={cn(
              "flex items-start gap-3 px-4 py-5 transition-colors hover:bg-sand-50",
              isActive && "bg-sand-50"
            )}
          >
            <Avatar size="lg" className="mt-0.5 shrink-0">
              <AvatarImage src={conv.otherAvatar ?? undefined} alt={conv.otherName} />
              <AvatarFallback>{getInitials(conv.otherName)}</AvatarFallback>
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
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatTimeAgo(conv.lastMessageAt)}
                </span>
              </div>

              <p className="truncate text-xs text-muted-foreground">
                {conv.jobTitle}
              </p>

              <div className="mt-0.5 flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "truncate text-sm",
                    hasUnread
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {conv.lastMessage ?? "Ingen meldinger enn\u00e5"}
                </p>
                {hasUnread && (
                  <Badge className="shrink-0 text-[10px] px-1.5 py-0">
                    {conv.unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </Card>
  );
}
