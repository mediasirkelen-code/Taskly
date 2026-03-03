import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";

export const metadata = {
  title: "Varsler — Taskly",
};

export default async function VarslerPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Varsler</h1>
        <p className="text-sm text-muted-foreground">
          Dine varsler og oppdateringer
        </p>
      </div>

      <div className="rounded-2xl border border-dashed p-12 text-center">
        <Bell className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">Ingen varsler</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Du har ingen varsler akkurat nå.
        </p>
      </div>
    </div>
  );
}
