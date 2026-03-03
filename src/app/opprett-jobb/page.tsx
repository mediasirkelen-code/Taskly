import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OpprettJobbClient } from "./client";

export const metadata = {
  title: "Legg ut jobb — Taskly",
  description:
    "Legg ut en jobb og motta anbud fra kvalifiserte håndverkere i ditt område.",
};

export default async function OpprettJobbPage() {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/logg-inn");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/logg-inn");
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug, icon")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <Suspense fallback={<div className="min-h-[80vh]" />}>
      <OpprettJobbClient categories={categories ?? []} />
    </Suspense>
  );
}
