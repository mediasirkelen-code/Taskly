import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { NotificationList } from "./notification-list";
import { MarkAllReadButton } from "./mark-all-read-button";

export const metadata = {
  title: "Varsler \u2014 Taskly",
};

export default async function VarslerPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch last 50 notifications
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  // Fetch unread count
  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Varsler</h1>
          <p className="text-sm text-muted-foreground">
            Dine varsler og oppdateringer
          </p>
        </div>
        {(unreadCount ?? 0) > 0 && <MarkAllReadButton />}
      </div>

      <NotificationList
        initialNotifications={notifications ?? []}
        userId={user.id}
      />
    </div>
  );
}
