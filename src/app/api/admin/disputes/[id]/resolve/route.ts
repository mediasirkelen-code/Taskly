import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, logAdminAction } from "@/lib/admin-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: disputeId } = await params;
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { user, admin } = auth;

  let body: { resolution?: string; refundAmountNOK?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ugyldig foresporsel" },
      { status: 400 }
    );
  }

  const { resolution, refundAmountNOK } = body;

  if (
    !resolution ||
    !["released", "refunded", "partially_refunded"].includes(resolution)
  ) {
    return NextResponse.json(
      { error: "Ugyldig resolusjon" },
      { status: 400 }
    );
  }

  const { data: dispute } = await admin
    .from("disputes")
    .select(
      "*, jobs!disputes_job_id_fkey(id, title, consumer_id), payments!disputes_payment_id_fkey(id, amount)"
    )
    .eq("id", disputeId)
    .eq("status", "open")
    .single();

  if (!dispute) {
    return NextResponse.json(
      { error: "Tvist ikke funnet" },
      { status: 404 }
    );
  }

  // Update dispute status (skip actual Stripe operations for now)
  const { error: updateError } = await admin
    .from("disputes")
    .update({
      status: "resolved",
      resolved_by: user.id,
      resolution,
      resolution_amount:
        resolution === "refunded"
          ? dispute.payments?.amount || null
          : refundAmountNOK || null,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", disputeId);

  if (updateError) {
    return NextResponse.json(
      { error: updateError.message },
      { status: 500 }
    );
  }

  await logAdminAction(admin, user.id, "resolve_dispute", "dispute", disputeId, {
    resolution,
    resolution_amount: refundAmountNOK || null,
    job_id: dispute.job_id,
  });

  return NextResponse.json({ success: true });
}
