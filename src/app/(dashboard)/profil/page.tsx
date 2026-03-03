import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Settings } from "lucide-react";

export const metadata = {
  title: "Innstillinger — Taskly",
};

export default async function ProfilPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone, avatar_url, role")
    .eq("id", user.id)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Innstillinger</h1>
        <p className="text-sm text-muted-foreground">
          Administrer profilen din og kontoinnstillinger
        </p>
      </div>

      <div className="rounded-2xl border border-dashed p-12 text-center">
        <Settings className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">Kommer snart</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Profilinnstillinger er under utvikling.
        </p>
      </div>
    </div>
  );
}
