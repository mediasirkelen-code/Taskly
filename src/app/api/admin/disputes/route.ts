import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { data: disputes, error } = await admin
    .from("disputes")
    .select(`
      *,
      jobs!disputes_job_id_fkey(id, title, consumer_id),
      payments!disputes_payment_id_fkey(id, amount, platform_fee),
      opener:profiles!disputes_opened_by_fkey(id, full_name, avatar_url)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Kunne ikke hente tvister" },
      { status: 500 }
    );
  }

  // Enrich with consumer and business profiles
  const enriched = await Promise.all(
    (disputes || []).map(async (dispute) => {
      // Get consumer profile
      let consumer = null;
      if (dispute.jobs?.consumer_id) {
        const { data } = await admin
          .from("profiles")
          .select("id, full_name, avatar_url")
          .eq("id", dispute.jobs.consumer_id)
          .single();
        consumer = data;
      }

      return { ...dispute, consumer };
    })
  );

  return NextResponse.json(enriched);
}
