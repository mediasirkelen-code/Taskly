"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { NotificationItem, type NotificationData } from "./notification-item";

export function NotificationList({
  initialNotifications,
  userId,
}: {
  initialNotifications: NotificationData[];
  userId: string;
}) {
  const [notifications, setNotifications] =
    useState<NotificationData[]>(initialNotifications);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newNotification = payload.new as NotificationData;
          setNotifications((prev) => {
            if (prev.some((n) => n.id === newNotification.id)) return prev;
            return [newNotification, ...prev];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new as NotificationData;
          setNotifications((prev) =>
            prev.map((n) => (n.id === updated.id ? updated : n))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  if (notifications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center">
        <Bell className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">Ingen varsler enn&aring;</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Du vil se varsler her n&aring;r det skjer noe nytt.
        </p>
      </div>
    );
  }

  return (
    <Card className="divide-y p-0">
      {notifications.map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </Card>
  );
}
