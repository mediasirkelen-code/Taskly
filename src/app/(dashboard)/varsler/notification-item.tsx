"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  Gavel,
  MessageSquare,
  CheckCircle,
  Star,
  CreditCard,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { markNotificationRead } from "@/lib/actions/notifications";
import type { NotificationType } from "@/types/database";

export type NotificationData = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
};

const ICON_MAP: Record<
  NotificationType,
  { icon: typeof Gavel; bgClass: string; textClass: string }
> = {
  new_bid: {
    icon: Gavel,
    bgClass: "bg-slate-50",
    textClass: "text-slate-600",
  },
  message: {
    icon: MessageSquare,
    bgClass: "bg-slate-50",
    textClass: "text-slate-600",
  },
  bid_accepted: {
    icon: CheckCircle,
    bgClass: "bg-green-50",
    textClass: "text-green-600",
  },
  review: {
    icon: Star,
    bgClass: "bg-amber-50",
    textClass: "text-amber-600",
  },
  payment: {
    icon: CreditCard,
    bgClass: "bg-emerald-50",
    textClass: "text-emerald-600",
  },
  job_match: {
    icon: Sparkles,
    bgClass: "bg-purple-50",
    textClass: "text-purple-600",
  },
  verification: {
    icon: ShieldCheck,
    bgClass: "bg-sky-50",
    textClass: "text-sky-600",
  },
};

function formatTimeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Akkurat n\u00e5";
  if (diffMins < 60) return `${diffMins} min siden`;
  if (diffHours < 24) return `${diffHours}t siden`;
  if (diffDays === 1) return "I g\u00e5r";
  if (diffDays < 7) return `${diffDays} dager siden`;
  return date.toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
}

function getNavigationUrl(notification: NotificationData): string | null {
  const data = notification.data;
  if (!data) return null;

  const jobId = data.job_id as string | undefined;
  const conversationId = data.conversation_id as string | undefined;

  switch (notification.type) {
    case "new_bid":
    case "bid_accepted":
      return jobId ? `/mine-jobber/${jobId}` : null;
    case "message":
      return conversationId ? `/meldinger/${conversationId}` : "/meldinger";
    case "review":
      return "/dashboard";
    case "payment":
      return jobId ? `/mine-jobber/${jobId}` : "/dashboard";
    case "job_match":
      return jobId ? `/finn-jobber/${jobId}` : "/finn-jobber";
    case "verification":
      return "/profil";
    default:
      return null;
  }
}

export function NotificationItem({
  notification,
}: {
  notification: NotificationData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { icon: Icon, bgClass, textClass } =
    ICON_MAP[notification.type] ?? ICON_MAP.message;
  const isUnread = !notification.is_read;

  function handleClick() {
    startTransition(async () => {
      if (!notification.is_read) {
        await markNotificationRead(notification.id);
      }
      const url = getNavigationUrl(notification);
      if (url) {
        router.push(url);
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "group flex w-full items-start gap-3.5 rounded-lg px-4 py-3.5 text-left transition-colors",
        isUnread
          ? "bg-primary/[0.04] hover:bg-primary/[0.07]"
          : "hover:bg-background"
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          bgClass
        )}
      >
        <Icon className={cn("h-[18px] w-[18px]", textClass)} />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm leading-snug",
              isUnread
                ? "font-semibold text-foreground"
                : "font-normal text-foreground/80"
            )}
          >
            {notification.title}
          </p>
          <div className="flex shrink-0 items-center gap-2 pt-0.5">
            <span
              className={cn(
                "text-xs text-muted-foreground",
                isUnread && "font-medium"
              )}
            >
              {formatTimeAgo(notification.created_at)}
            </span>
            {isUnread && (
              <span className="h-2 w-2 rounded-full bg-primary" />
            )}
          </div>
        </div>
        {notification.body && (
          <p className="mt-0.5 line-clamp-1 text-[13px] leading-relaxed text-muted-foreground">
            {notification.body}
          </p>
        )}
      </div>
    </button>
  );
}
