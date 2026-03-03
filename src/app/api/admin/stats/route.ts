import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const [
    { count: totalUsers },
    { count: consumers },
    { count: businesses },
    { count: openJobs },
    { count: totalPayments },
    recentUsers,
    recentAudit,
  ] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("*", { count: "exact", head: true }).eq("role", "consumer"),
    admin.from("profiles").select("*", { count: "exact", head: true }).eq("role", "business"),
    admin.from("jobs").select("*", { count: "exact", head: true }).eq("status", "open"),
    admin.from("payments").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("id, full_name, role, avatar_url, created_at").order("created_at", { ascending: false }).limit(5),
    admin.from("admin_audit_log").select("id, admin_id, action, entity_type, entity_id, created_at").order("created_at", { ascending: false }).limit(10),
  ]);

  // Revenue: sum of platform_fee from completed payments in last 7 days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: revenueData } = await admin
    .from("payments")
    .select("platform_fee")
    .eq("status", "completed")
    .gte("created_at", sevenDaysAgo);

  const weeklyRevenue = (revenueData || []).reduce(
    (sum: number, p: { platform_fee: number | null }) => sum + (p.platform_fee || 0), 0
  );

  // Projection: open jobs budget total and commission estimate
  const { data: openJobBudgets } = await admin
    .from("jobs")
    .select("budget_max")
    .eq("status", "open");

  const openJobsBudgetTotal = (openJobBudgets || []).reduce(
    (sum: number, j: { budget_max: number | null }) => sum + (j.budget_max || 0), 0
  );
  const openJobsCommission = Math.round(openJobsBudgetTotal * 0.12);

  // Pending escrow
  const { data: escrowData } = await admin
    .from("payments")
    .select("platform_fee")
    .eq("status", "pending");

  const escrowPending = (escrowData || []).reduce(
    (sum: number, p: { platform_fee: number | null }) => sum + (p.platform_fee || 0), 0
  );

  // Moderation counts
  const [
    { count: pendingModeration },
    { count: flaggedModeration },
  ] = await Promise.all([
    admin.from("jobs").select("*", { count: "exact", head: true }).eq("moderation_status", "pending"),
    admin.from("jobs").select("*", { count: "exact", head: true }).eq("moderation_status", "flagged"),
  ]);

  // Open disputes
  const { count: openDisputes } = await admin
    .from("disputes")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");

  return NextResponse.json({
    stats: {
      totalUsers: totalUsers || 0,
      consumers: consumers || 0,
      businesses: businesses || 0,
      openJobs: openJobs || 0,
      totalPayments: totalPayments || 0,
      weeklyRevenue,
      openDisputes: openDisputes || 0,
    },
    projection: {
      openJobsBudgetTotal,
      openJobsCommission,
      openJobsCount: (openJobBudgets || []).length,
      escrowPending,
      escrowPendingCount: (escrowData || []).length,
    },
    moderation: {
      pending: pendingModeration || 0,
      flagged: flaggedModeration || 0,
    },
    recentUsers: recentUsers.data || [],
    recentAudit: recentAudit.data || [],
  });
}
