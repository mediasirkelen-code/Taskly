import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const period = searchParams.get("period") || "";
  const offset = (page - 1) * limit;

  // Build date filter
  let dateFilter: string | null = null;
  if (period === "week") {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    dateFilter = d.toISOString();
  } else if (period === "month") {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    dateFilter = d.toISOString();
  } else if (period === "quarter") {
    const d = new Date();
    d.setMonth(d.getMonth() - 3);
    dateFilter = d.toISOString();
  }

  let query = admin
    .from("payments")
    .select(
      `
      id, amount, platform_fee, status, created_at,
      jobs!payments_job_id_fkey(id, title),
      payer:profiles!payments_payer_id_fkey(full_name),
      payee:profiles!payments_payee_id_fkey(full_name)
    `,
      { count: "exact" }
    );

  if (dateFilter) {
    query = query.gte("created_at", dateFilter);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Compute summary with same date filter
  let summaryQuery = admin
    .from("payments")
    .select("amount, platform_fee, status");
  if (dateFilter) {
    summaryQuery = summaryQuery.gte("created_at", dateFilter);
  }
  const { data: allPayments } = await summaryQuery;

  const totalVolume = (allPayments || []).reduce(
    (s, p) => s + (p.amount || 0),
    0
  );
  const platformRevenue = (allPayments || []).reduce(
    (s, p) => s + (p.platform_fee || 0),
    0
  );
  const completedPayments = (allPayments || []).filter(
    (p) => p.status === "completed"
  );
  const pendingPayments = (allPayments || []).filter(
    (p) => p.status === "pending"
  );
  const avgTransaction =
    completedPayments.length > 0
      ? Math.round(
          completedPayments.reduce((s, p) => s + (p.amount || 0), 0) /
            completedPayments.length
        )
      : 0;

  return NextResponse.json({
    payments: data || [],
    total: count || 0,
    page,
    limit,
    summary: {
      totalVolume,
      platformRevenue,
      avgTransaction,
      pendingCount: pendingPayments.length,
    },
  });
}
