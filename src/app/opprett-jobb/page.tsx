import { Suspense } from "react";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { OpprettJobbClient } from "./client";
import { getJobForRepost } from "@/lib/actions/jobs";

export const metadata = {
  title: "Legg ut jobb — Taskly",
  description:
    "Legg ut en jobb og motta anbud fra kvalifiserte håndverkere i ditt område.",
};

export default async function OpprettJobbPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const supabase = await createClient();

  let user = null;
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  // Use service client for category fetching (available without auth)
  const serviceClient = await createServiceClient();
  const { data: categories } = await serviceClient
    .from("categories")
    .select("id, name, slug, icon")
    .eq("is_active", true)
    .order("sort_order");

  const { from } = await searchParams;
  const repostData = user && from ? await getJobForRepost(from) : null;

  return (
    <Suspense fallback={<div className="min-h-[80vh]" />}>
      <OpprettJobbClient
        categories={categories ?? []}
        repostData={repostData}
        isAuthenticated={!!user}
      />
    </Suspense>
  );
}
