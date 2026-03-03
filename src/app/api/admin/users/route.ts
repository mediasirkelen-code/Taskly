import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import type { UserRole } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const search = searchParams.get("search") || "";
  const role = searchParams.get("role") || "";
  const status = searchParams.get("status") || "";
  const offset = (page - 1) * limit;

  let query = admin
    .from("profiles")
    .select("id, full_name, role, avatar_url, is_suspended, created_at", { count: "exact" });

  if (role && role !== "all") {
    query = query.eq("role", role as UserRole);
  }

  if (status === "suspended") {
    query = query.eq("is_suspended", true);
  } else if (status === "active") {
    query = query.eq("is_suspended", false);
  }

  if (search) {
    if (search.includes("@")) {
      // Email search
      const { data: authList } = await admin.auth.admin.listUsers({ perPage: 50 });
      const matchedIds = (authList?.users || [])
        .filter((u) => u.email?.toLowerCase().includes(search.toLowerCase()))
        .map((u) => u.id);
      if (matchedIds.length > 0) {
        query = query.in("id", matchedIds);
      } else {
        return NextResponse.json({ users: [], total: 0, page, limit });
      }
    } else {
      query = query.ilike("full_name", `%${search}%`);
    }
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Get emails for current page users
  const userIds = (data || []).map((u) => u.id);
  const emailMap: Record<string, string> = {};
  if (userIds.length > 0) {
    const results = await Promise.all(
      userIds.map((id) => admin.auth.admin.getUserById(id))
    );
    for (const result of results) {
      if (result.data?.user) {
        emailMap[result.data.user.id] = result.data.user.email || "";
      }
    }
  }

  const users = (data || []).map((u) => ({
    ...u,
    email: emailMap[u.id] || "",
  }));

  return NextResponse.json({ users, total: count || 0, page, limit });
}
