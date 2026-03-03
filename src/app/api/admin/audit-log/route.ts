import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "30");
  const entityType = searchParams.get("entity_type") || "";
  const offset = (page - 1) * limit;

  let query = admin
    .from("admin_audit_log")
    .select("id, admin_id, action, entity_type, entity_id, details, created_at", { count: "exact" });

  if (entityType) {
    query = query.eq("entity_type", entityType);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ entries: data || [], total: count || 0, page, limit });
}
