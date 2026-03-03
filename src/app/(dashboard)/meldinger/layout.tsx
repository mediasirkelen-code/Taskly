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

  const { data, error } = await getConversations();

  return (
    <>
      <ConversationsHydrator conversations={data ?? []} />
      <MessagingShell error={error ?? null}>
        {children}
      </MessagingShell>
    </>
  );
}
