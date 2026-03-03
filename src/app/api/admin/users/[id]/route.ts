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

  const { data: profile, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !profile) {
    return NextResponse.json({ error: "Bruker ikke funnet" }, { status: 404 });
  }

  // Get email
  const { data: authData } = await admin.auth.admin.getUserById(id);
  const email = authData?.user?.email || "";

  // Get user's jobs (if consumer)
  const { data: jobs } = await admin
    .from("jobs")
    .select("id, title, status, budget_min, budget_max, created_at")
    .eq("consumer_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  // Get business info + bids (if business)
  const { data: business } = await admin
    .from("businesses")
    .select("id, company_name, org_number, city, is_verified, avg_rating, total_reviews")
    .eq("profile_id", id)
    .maybeSingle();

  let bids: unknown[] = [];
  if (business) {
    const { data: bidData } = await admin
      .from("bids")
      .select("id, job_id, amount, status, created_at, jobs(title)")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(10);
    bids = bidData || [];
  }

  return NextResponse.json({
    profile: { ...profile, email },
    business,
    jobs: jobs || [],
    bids,
  });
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

  const { action, reason } = body;

  if (action === "suspend") {
    const { error } = await admin
      .from("profiles")
      .update({
        is_suspended: true,
        suspended_at: new Date().toISOString(),
        suspended_by: adminUser.id,
        suspension_reason: reason || null,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await logAdminAction(admin, adminUser.id, "suspend_user", "user", id, { reason });
    return NextResponse.json({ success: true });
  }

  if (action === "unsuspend") {
    const { error } = await admin
      .from("profiles")
      .update({
        is_suspended: false,
        suspended_at: null,
        suspended_by: null,
        suspension_reason: null,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await logAdminAction(admin, adminUser.id, "unsuspend_user", "user", id);
    return NextResponse.json({ success: true });
  }

  if (action === "change_role") {
    const { role } = body;
    if (!["consumer", "business", "admin"].includes(role)) {
      return NextResponse.json({ error: "Ugyldig rolle" }, { status: 400 });
    }
    const { error } = await admin.from("profiles").update({ role }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await logAdminAction(admin, adminUser.id, "change_role", "user", id, { role });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
}
