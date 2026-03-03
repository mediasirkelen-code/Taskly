import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const [
    { count: totalCount },
    { count: completedCount },
    { count: pendingCount },
    { count: failedCount },
    recentEntries,
  ] = await Promise.all([
    admin.from("embedding_queue").select("*", { count: "exact", head: true }),
    admin.from("embedding_queue").select("*", { count: "exact", head: true }).eq("status", "completed"),
    admin.from("embedding_queue").select("*", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("embedding_queue").select("*", { count: "exact", head: true }).eq("status", "failed"),
    admin.from("embedding_queue").select("*").order("created_at", { ascending: false }).limit(20),
  ]);

  return NextResponse.json({
    summary: {
      total: totalCount || 0,
      completed: completedCount || 0,
      pending: pendingCount || 0,
      failed: failedCount || 0,
      successRate: totalCount ? Math.round(((completedCount || 0) / totalCount) * 100) : 0,
    },
    recent: recentEntries.data || [],
  });
}
