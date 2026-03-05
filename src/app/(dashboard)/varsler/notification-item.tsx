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
    bgClass: "bg-navy-50",
    textClass: "text-navy-600",
  },
  message: {
    icon: MessageSquare,
    bgClass: "bg-navy-50",
    textClass: "text-navy-600",
  },
  bid_accepted: {
    icon: CheckCircle,
    bgClass: "bg-navy-100",
    textClass: "text-navy-600",
  },
  review: {
    icon: Star,
    bgClass: "bg-coral-50",
    textClass: "text-coral-700",
  },
  payment: {
    icon: CreditCard,
    bgClass: "bg-navy-100",
    textClass: "text-navy-600",
  },
  job_match: {
    icon: Sparkles,
    bgClass: "bg-coral-100",
    textClass: "text-coral-700",
  },
  verification: {
    icon: ShieldCheck,
    bgClass: "bg-navy-50",
    textClass: "text-navy-600",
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
        "group flex w-full items-start gap-3.5 rounded-[10px] px-4 py-3.5 text-left transition-colors",
        isUnread
          ? "bg-navy-600/[0.04] hover:bg-navy-600/[0.07]"
          : "hover:bg-page"
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]",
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
                ? "font-semibold text-ink"
                : "font-normal text-ink/80"
            )}
          >
            {notification.title}
          </p>
          <div className="flex shrink-0 items-center gap-2 pt-0.5">
            <span
              className={cn(
                "text-xs text-dim",
                isUnread && "font-medium"
              )}
            >
              {formatTimeAgo(notification.created_at)}
            </span>
            {isUnread && (
              <span className="h-2 w-2 rounded-full bg-navy-600" />
            )}
          </div>
        </div>
        {notification.body && (
          <p className="mt-0.5 line-clamp-1 text-[13px] leading-relaxed text-dim">
            {notification.body}
          </p>
        )}
      </div>
    </button>
  );
}
