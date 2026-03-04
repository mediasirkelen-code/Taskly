"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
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
  activeId,
  search = "",
  onSelect,
}: {
  activeId?: string;
  search?: string;
  onSelect?: () => void;
}) {
  const { grouped } = useRealtimeMessenger();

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

  const activeJobs = filtered.filter((g) => ACTIVE_STATUSES.includes(g.jobStatus));
  const finishedJobs = filtered.filter((g) => !ACTIVE_STATUSES.includes(g.jobStatus));

  if (grouped.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Ingen samtaler ennaa
      </div>
    );
  }

  if (filtered.length === 0 && search.trim()) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        Ingen treff for &ldquo;{search}&rdquo;
      </div>
    );
  }

  return (
    <div>
      {activeJobs.map((group) => (
        <JobGroup key={group.jobId} group={group} activeId={activeId} onSelect={onSelect} defaultOpen />
      ))}
      {finishedJobs.map((group) => (
        <JobGroup key={group.jobId} group={group} activeId={activeId} onSelect={onSelect} defaultOpen={false} />
      ))}
    </div>
  );
}

function JobGroup({
  group,
  activeId,
  onSelect,
  defaultOpen,
}: {
  group: GroupedConversations;
  activeId?: string;
  onSelect?: () => void;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const totalUnread = group.conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-muted/50 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
              open ? "rotate-0" : "-rotate-90"
            )}
          />
          <span className="truncate font-medium">{group.jobTitle}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            ({group.conversations.length})
          </span>
        </span>
        {totalUnread > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {totalUnread}
          </span>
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
                onClick={() => onSelect?.()}
                className={cn(
                  "flex min-h-14 items-center gap-3 border-l-[3px] border-transparent px-4 py-3 pl-8 transition-colors hover:bg-background",
                  isActive && "border-primary bg-background"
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
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                    {conv.unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
