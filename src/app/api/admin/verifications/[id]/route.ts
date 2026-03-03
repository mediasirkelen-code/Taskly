import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: businessId } = await params;
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { user, admin } = auth;

  let body: { action?: string; reason?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ugyldig foresporselsformat" },
      { status: 400 }
    );
  }

  const { action, reason } = body;

  if (!action || !["approve", "reject"].includes(action)) {
    return NextResponse.json(
      { error: "Ugyldig handling. Bruk: approve eller reject" },
      { status: 400 }
    );
  }

  if (action === "reject" && !reason) {
    return NextResponse.json(
      { error: "Avvisning krever en begrunnelse" },
      { status: 400 }
    );
  }

  // Fetch the business to verify it exists and is pending
  const { data: business, error: fetchError } = await admin
    .from("businesses")
    .select("id, company_name, profile_id, verification_status")
    .eq("id", businessId)
    .single();

  if (fetchError || !business) {
    return NextResponse.json(
      { error: "Bedrift ikke funnet" },
      { status: 404 }
    );
  }

  if (business.verification_status !== "pending") {
    return NextResponse.json(
      { error: "Denne bedriften har allerede blitt behandlet" },
      { status: 409 }
    );
  }

  // Build update payload
  const now = new Date().toISOString();
  const updatePayload =
    action === "approve"
      ? {
          verification_status: "verified" as const,
          verified_at: now,
          verified_by: user.id,
        }
      : {
          verification_status: "rejected" as const,
          rejection_reason: reason,
          verified_at: now,
          verified_by: user.id,
        };

  const { data: updated, error: updateError } = await admin
    .from("businesses")
    .update(updatePayload)
    .eq("id", businessId)
    .select()
    .single();

  if (updateError) {
    return NextResponse.json(
      { error: "Kunne ikke oppdatere bedriften: " + updateError.message },
      { status: 500 }
    );
  }

  // Send notification to business owner
  if (business.profile_id) {
    const notificationTitle =
      action === "approve"
        ? "Bedriften din er verifisert!"
        : "Verifisering avvist";

    const notificationBody =
      action === "approve"
        ? `${business.company_name} er na verifisert og kan motta oppdrag.`
        : `Verifisering av ${business.company_name} ble avvist. Grunn: ${reason}`;

    await admin.from("notifications").insert({
      user_id: business.profile_id,
      type: "verification",
      title: notificationTitle,
      body: notificationBody,
      data: {
        business_id: businessId,
        action,
        reason: reason || null,
      },
    });
  }

  // Log to admin_audit_log
  await logAdminAction(
    admin,
    user.id,
    action === "approve" ? "business.verify" : "business.reject",
    "business",
    businessId,
    {
      company_name: business.company_name,
      action,
      reason: reason || null,
    }
  );

  return NextResponse.json(updated);
}
