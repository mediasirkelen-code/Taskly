"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bidSchema } from "@/lib/validations";

export async function submitBid(jobId: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Resolve business_id from profile
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Verify job is still open
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status, consumer_id")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.status !== "open") return { error: "Oppdraget er ikke lenger åpent for anbud" };

  // Validate input
  const raw = {
    amount: formData.get("amount"),
    description: formData.get("description"),
    estimated_days: formData.get("estimated_days") || undefined,
  };

  const result = bidSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Check for existing bid
  const { data: existingBid } = await supabase
    .from("bids")
    .select("id")
    .eq("job_id", jobId)
    .eq("business_id", business.id)
    .maybeSingle();

  if (existingBid) return { error: "Du har allerede gitt anbud på denne jobben" };

  // Insert bid
  const { error } = await supabase.from("bids").insert({
    job_id: jobId,
    business_id: business.id,
    amount: result.data.amount,
    description: result.data.description,
    estimated_days: result.data.estimated_days ?? null,
  });

  if (error) {
    console.error("submitBid error:", error);
    return { error: "Kunne ikke sende anbud. Prøv igjen." };
  }

  // Auto-create conversation and insert system message
  let conversationId: string | null = null;
  try {
    const { data: existingConv } = await supabase
      .from("conversations")
      .select("id")
      .eq("job_id", jobId)
      .eq("consumer_id", job.consumer_id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (existingConv) {
      conversationId = existingConv.id;
    } else {
      const { data: newConv } = await supabase
        .from("conversations")
        .insert({
          job_id: jobId,
          consumer_id: job.consumer_id,
          business_id: business.id,
        })
        .select("id")
        .single();
      conversationId = newConv?.id ?? null;
    }

    if (conversationId) {
      const amount = result.data.amount;
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: `Nytt anbud lagt inn: ${amount.toLocaleString("nb-NO")} kr`,
        message_type: "system",
      });
    }
  } catch (convError) {
    console.error("Auto-create conversation error:", convError);
  }

  revalidatePath(`/finn-jobber/${jobId}`);
  revalidatePath("/mine-anbud");
  revalidatePath("/meldinger");
  revalidatePath("/dashboard");
  return { success: true, conversationId };
}

export async function withdrawBid(bidId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership
  const { data: bid } = await supabase
    .from("bids")
    .select("id, business_id, businesses!inner(profile_id)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const businesses = bid.businesses as unknown as { profile_id: string };
  if (businesses.profile_id !== user.id) {
    return { error: "Ingen tilgang" };
  }

  const { error } = await supabase
    .from("bids")
    .update({ status: "withdrawn" })
    .eq("id", bidId);

  if (error) {
    console.error("withdrawBid error:", error);
    return { error: "Kunne ikke trekke tilbake anbudet" };
  }

  revalidatePath("/mine-anbud");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function acceptBid(bidId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Fetch bid with job info to verify ownership
  const { data: bid } = await supabase
    .from("bids")
    .select("id, job_id, status, jobs!inner(consumer_id, status)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const job = bid.jobs as unknown as { consumer_id: string; status: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (bid.status !== "pending") return { error: "Anbudet kan ikke aksepteres" };
  if (job.status !== "open") return { error: "Jobben er ikke lenger åpen" };

  // Accept this bid
  const { error: acceptError } = await supabase
    .from("bids")
    .update({ status: "accepted" })
    .eq("id", bidId);

  if (acceptError) return { error: "Kunne ikke akseptere anbudet" };

  // Reject all other pending bids on same job
  await supabase
    .from("bids")
    .update({ status: "rejected" })
    .eq("job_id", bid.job_id)
    .eq("status", "pending")
    .neq("id", bidId);

  // Set job to in_progress
  await supabase
    .from("jobs")
    .update({ status: "in_progress" })
    .eq("id", bid.job_id);

  // Send system message about acceptance
  try {
    const { data: bidForConv } = await supabase
      .from("bids")
      .select("business_id")
      .eq("id", bidId)
      .single();

    if (bidForConv) {
      const { data: conv } = await supabase
        .from("conversations")
        .select("id")
        .eq("job_id", bid.job_id)
        .eq("business_id", bidForConv.business_id)
        .maybeSingle();

      if (conv) {
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender_id: user.id,
          content: "Anbud akseptert",
          message_type: "system",
        });
      }
    }
  } catch (sysErr) {
    console.error("System message error:", sysErr);
  }

  revalidatePath(`/mine-jobber/${bid.job_id}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rejectBid(bidId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const { data: bid } = await supabase
    .from("bids")
    .select("id, job_id, status, jobs!inner(consumer_id)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const job = bid.jobs as unknown as { consumer_id: string };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (bid.status !== "pending") return { error: "Anbudet kan ikke avslås" };

  const { error } = await supabase
    .from("bids")
    .update({ status: "rejected" })
    .eq("id", bidId);

  if (error) return { error: "Kunne ikke avslå anbudet" };

  // Insert system message about rejection
  try {
    const { data: bidForConv } = await supabase
      .from("bids")
      .select("business_id")
      .eq("id", bidId)
      .single();

    if (bidForConv) {
      const { data: conv } = await supabase
        .from("conversations")
        .select("id")
        .eq("job_id", bid.job_id)
        .eq("business_id", bidForConv.business_id)
        .maybeSingle();

      if (conv) {
        await supabase.from("messages").insert({
          conversation_id: conv.id,
          sender_id: user.id,
          content: "Anbud avslått",
          message_type: "system",
        });
      }
    }
  } catch (sysErr) {
    console.error("System message error:", sysErr);
  }

  revalidatePath(`/mine-jobber/${bid.job_id}`);
  revalidatePath("/mine-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function submitBidFromChat(input: {
  conversationId: string;
  jobId: string;
  amount: number;
  description: string;
  estimatedDays?: number;
}) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate with existing bidSchema
  const result = bidSchema.safeParse({
    amount: input.amount,
    description: input.description,
    estimated_days: input.estimatedDays,
  });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Get business for current user
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Verify job is open
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status")
    .eq("id", input.jobId)
    .single();
  if (!job || job.status !== "open") return { error: "Jobben er ikke lenger åpen" };

  // Check for existing bid
  const { data: existingBid } = await supabase
    .from("bids")
    .select("id")
    .eq("job_id", input.jobId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (existingBid) return { error: "Du har allerede lagt inn et anbud" };

  // Create bid
  const { data: newBid, error: bidError } = await supabase
    .from("bids")
    .insert({
      job_id: input.jobId,
      business_id: business.id,
      amount: result.data.amount,
      description: result.data.description,
      estimated_days: result.data.estimated_days ?? null,
    })
    .select("id")
    .single();

  if (bidError || !newBid) {
    console.error("submitBidFromChat error:", bidError);
    return { error: "Kunne ikke sende anbud. Prøv igjen." };
  }

  // Insert bid card message
  const bidCardContent = JSON.stringify({
    bidId: newBid.id,
    amount: result.data.amount,
    estimatedDays: result.data.estimated_days ?? null,
    description: result.data.description,
  });

  await supabase.from("messages").insert({
    conversation_id: input.conversationId,
    sender_id: user.id,
    content: bidCardContent,
    message_type: "bid",
  });

  revalidatePath("/meldinger", "layout");
  return { success: true };
}
