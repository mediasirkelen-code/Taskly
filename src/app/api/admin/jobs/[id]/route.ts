import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;
  const { id } = await params;

  const { data: job, error } = await admin
    .from("jobs")
    .select("*, profiles!jobs_consumer_id_fkey(id, full_name, avatar_url)")
    .eq("id", id)
    .single();

  if (error || !job) {
    return NextResponse.json({ error: "Oppdrag ikke funnet" }, { status: 404 });
  }

  // Fetch bids with business info
  const { data: bids } = await admin
    .from("bids")
    .select("id, business_id, amount, status, estimated_days, created_at, businesses!bids_business_id_fkey(company_name, profile_id, profiles!businesses_profile_id_fkey(full_name, avatar_url))")
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  // Fetch category
  const { data: category } = await admin
    .from("categories")
    .select("name")
    .eq("id", job.category_id)
    .single();

  return NextResponse.json({ job: { ...job, category_name: category?.name }, bids: bids || [] });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { user: adminUser, admin } = auth;
  const { id } = await params;
  const body = await request.json();

  const { moderation_status, moderation_note } = body;

  if (!["pending", "approved", "rejected", "flagged"].includes(moderation_status)) {
    return NextResponse.json({ error: "Ugyldig modereringsstatus" }, { status: 400 });
  }

  const { data: job } = await admin
    .from("jobs")
    .select("consumer_id, title")
    .eq("id", id)
    .single();

  if (!job) {
    return NextResponse.json({ error: "Oppdrag ikke funnet" }, { status: 404 });
  }

  const { error } = await admin
    .from("jobs")
    .update({
      moderation_status,
      moderation_note: moderation_note || null,
      moderated_by: adminUser.id,
      moderated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminAction(admin, adminUser.id, `moderate_job_${moderation_status}`, "job", id, {
    moderation_status,
    moderation_note,
  });

  // Notify job owner
  const notificationMap: Record<string, { title: string; body: string }> = {
    approved: { title: "Oppdrag godkjent", body: `Oppdraget "${job.title}" er godkjent og synlig for bedrifter.` },
    rejected: { title: "Oppdrag avvist", body: moderation_note ? `Oppdraget "${job.title}" ble avvist: ${moderation_note}` : `Oppdraget "${job.title}" ble avvist.` },
    flagged: { title: "Oppdrag under gjennomgang", body: `Oppdraget "${job.title}" er flagget for gjennomgang.` },
  };

  if (notificationMap[moderation_status]) {
    await admin.from("notifications").insert({
      user_id: job.consumer_id,
      type: "payment", // Reuse existing notification type
      title: notificationMap[moderation_status].title,
      body: notificationMap[moderation_status].body,
      data: { job_id: id },
    });
  }

  return NextResponse.json({ success: true });
}
