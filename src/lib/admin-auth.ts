import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

interface AdminAuthSuccess {
  user: { id: string; email: string };
  profile: { id: string; role: string; full_name: string | null };
  admin: Awaited<ReturnType<typeof createServiceClient>>;
}

interface AdminAuthError {
  error: NextResponse;
}

export async function requireAdmin(): Promise<AdminAuthSuccess | AdminAuthError> {
  const supabase = await createClient();
  if (!supabase) {
    return { error: NextResponse.json({ error: "Ikke konfigurert" }, { status: 500 }) };
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: NextResponse.json({ error: "Ikke autentisert" }, { status: 401 }) };
  }

  const admin = await createServiceClient();

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, role, full_name")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "admin") {
    return { error: NextResponse.json({ error: "Ingen tilgang" }, { status: 403 }) };
  }

  return {
    user: { id: user.id, email: user.email! },
    profile,
    admin,
  };
}

export async function logAdminAction(
  admin: Awaited<ReturnType<typeof createServiceClient>>,
  adminId: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, unknown>
) {
  await admin.from("admin_audit_log").insert({
    admin_id: adminId,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    details: details || {},
  });
}
