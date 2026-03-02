import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getConversations } from "@/lib/actions/messages";
import { ConversationList } from "@/components/messaging/conversation-list";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Meldinger \u2014 Taskly",
};

export default async function MeldingerPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { data: conversations, error } = await getConversations();

  if (error || !conversations) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Meldinger</h1>
          <p className="text-sm text-muted-foreground">
            Dine samtaler med kunder
          </p>
        </div>
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Kunne ikke laste meldinger</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Pr&oslash;v igjen senere.
          </p>
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Meldinger</h1>
          <p className="text-sm text-muted-foreground">
            Dine samtaler med kunder
          </p>
        </div>
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen meldinger</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Du har ingen samtaler enn&aring;. Gi et anbud for &aring; starte en samtale.
          </p>
          <Button asChild className="mt-4">
            <Link href="/finn-jobber">Finn oppdrag</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meldinger</h1>
        <p className="text-sm text-muted-foreground">
          Dine samtaler med kunder
        </p>
      </div>

      <div className="rounded-xl border">
        <ConversationList conversations={conversations} />
      </div>
    </div>
  );
}
