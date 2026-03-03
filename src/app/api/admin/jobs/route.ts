import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import type { ModerationStatus } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const moderation = searchParams.get("moderation") || "";
  const search = searchParams.get("search") || "";
  const offset = (page - 1) * limit;

  let query = admin
    .from("jobs")
    .select("id, title, status, budget_min, budget_max, moderation_status, moderation_note, created_at, consumer_id, profiles!jobs_consumer_id_fkey(full_name)", { count: "exact" });

  if (moderation && moderation !== "all") {
    query = query.eq("moderation_status", moderation as ModerationStatus);
  }

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ jobs: data || [], total: count || 0, page, limit });
}
