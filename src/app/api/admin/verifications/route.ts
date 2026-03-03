import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { admin } = auth;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending";

  const validStatuses = ["pending", "verified", "rejected"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json(
      { error: "Ugyldig status. Bruk: pending, verified, rejected" },
      { status: 400 }
    );
  }

  const { data: businesses, error } = await admin
    .from("businesses")
    .select(
      `
      id,
      company_name,
      org_number,
      verification_status,
      city,
      postal_code,
      brreg_company_name,
      brreg_address,
      brreg_city,
      brreg_postal_code,
      brreg_org_form,
      rejection_reason,
      verified_at,
      verified_by,
      created_at,
      profile_id,
      profiles!businesses_profile_id_fkey(full_name, avatar_url)
    `
    )
    .eq("verification_status", status as "pending" | "verified" | "rejected")
    .order("created_at", { ascending: status === "pending" });

  if (error) {
    return NextResponse.json(
      { error: "Kunne ikke hente verifiseringer: " + error.message },
      { status: 500 }
    );
  }

  const result = (businesses || []).map((b) => ({
    id: b.id,
    company_name: b.company_name,
    org_number: b.org_number,
    verification_status: b.verification_status,
    city: b.city,
    postal_code: b.postal_code,
    brreg_company_name: b.brreg_company_name,
    brreg_address: b.brreg_address,
    brreg_city: b.brreg_city,
    brreg_postal_code: b.brreg_postal_code,
    brreg_org_form: b.brreg_org_form,
    rejection_reason: b.rejection_reason,
    verified_at: b.verified_at,
    verified_by: b.verified_by,
    created_at: b.created_at,
    profile_id: b.profile_id,
    profile: b.profiles,
  }));

  return NextResponse.json(result);
}
