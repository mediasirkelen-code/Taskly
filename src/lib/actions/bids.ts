"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bidSchema, wizardBidSchema } from "@/lib/validations";

export async function submitBid(jobId: string, formData: FormData, jobPartId?: string) {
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
    .select("id, status, consumer_id, is_multi_part")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.status !== "open" && job.status !== "in_progress") return { error: "Oppdraget er ikke lenger åpent for anbud" };

  // For multi-part jobs, verify the part exists and is open
  if (jobPartId) {
    const { data: part } = await supabase
      .from("job_parts")
      .select("id, status, category_id")
      .eq("id", jobPartId)
      .eq("job_id", jobId)
      .single();

    if (!part) return { error: "Deljobben finnes ikke" };
    if (part.status !== "open") return { error: "Denne deljobben er ikke lenger åpen for anbud" };

    // Category restriction: business must have matching category
    const { data: catMatch } = await supabase
      .from("business_categories")
      .select("category_id")
      .eq("business_id", business.id)
      .eq("category_id", part.category_id)
      .maybeSingle();

    if (!catMatch) {
      return { error: "Ditt fagområde dekker ikke denne deljobben" };
    }
  }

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

  // Check for existing bid (scoped to part or job)
  let existingBidQuery = supabase
    .from("bids")
    .select("id")
    .eq("job_id", jobId)
    .eq("business_id", business.id);

  if (jobPartId) {
    existingBidQuery = existingBidQuery.eq("job_part_id", jobPartId);
  } else {
    existingBidQuery = existingBidQuery.is("job_part_id", null);
  }

  const { data: existingBid } = await existingBidQuery.maybeSingle();

  if (existingBid) return { error: jobPartId ? "Du har allerede gitt anbud på denne deljobben" : "Du har allerede gitt anbud på denne jobben" };

  // Insert bid
  const { error } = await supabase.from("bids").insert({
    job_id: jobId,
    job_part_id: jobPartId ?? null,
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
    .select("id, job_id, job_part_id, status, jobs!inner(consumer_id, status, is_multi_part)")
    .eq("id", bidId)
    .single();

  if (!bid) return { error: "Anbud ikke funnet" };

  const job = bid.jobs as unknown as { consumer_id: string; status: string; is_multi_part: boolean };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (bid.status !== "pending") return { error: "Anbudet kan ikke aksepteres" };
  if (job.status !== "open" && !(job.is_multi_part && job.status === "in_progress")) {
    return { error: "Jobben er ikke lenger åpen" };
  }

  // Accept this bid
  const { error: acceptError } = await supabase
    .from("bids")
    .update({ status: "accepted" })
    .eq("id", bidId);

  if (acceptError) return { error: "Kunne ikke akseptere anbudet" };

  if (job.is_multi_part && bid.job_part_id) {
    // Multi-part: reject only bids on the SAME part, not all bids on the job
    await supabase
      .from("bids")
      .update({ status: "rejected" })
      .eq("job_part_id", bid.job_part_id)
      .eq("status", "pending")
      .neq("id", bidId);

    // Set part status to in_progress (trigger will update parent job)
    await supabase
      .from("job_parts")
      .update({ status: "in_progress" })
      .eq("id", bid.job_part_id);
  } else {
    // Single job: reject all other pending bids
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
  }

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
  jobPartId?: string;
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

  // For multi-part jobs, verify the part exists and check category restriction
  if (input.jobPartId) {
    const { data: part } = await supabase
      .from("job_parts")
      .select("id, status, category_id")
      .eq("id", input.jobPartId)
      .eq("job_id", input.jobId)
      .single();

    if (!part) return { error: "Deljobben finnes ikke" };
    if (part.status !== "open") return { error: "Denne deljobben er ikke lenger åpen for anbud" };

    const { data: catMatch } = await supabase
      .from("business_categories")
      .select("category_id")
      .eq("business_id", business.id)
      .eq("category_id", part.category_id)
      .maybeSingle();

    if (!catMatch) {
      return { error: "Ditt fagområde dekker ikke denne deljobben" };
    }
  }

  // Check for existing bid (scoped to part if provided)
  let existingBidQuery = supabase
    .from("bids")
    .select("id")
    .eq("job_id", input.jobId)
    .eq("business_id", business.id);

  if (input.jobPartId) {
    existingBidQuery = existingBidQuery.eq("job_part_id", input.jobPartId);
  } else {
    existingBidQuery = existingBidQuery.is("job_part_id", null);
  }

  const { data: existingBid } = await existingBidQuery.maybeSingle();
  if (existingBid) return { error: "Du har allerede lagt inn et anbud" };

  // Create bid
  const { data: newBid, error: bidError } = await supabase
    .from("bids")
    .insert({
      job_id: input.jobId,
      job_part_id: input.jobPartId ?? null,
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

export async function submitWizardBid(input: {
  jobId: string;
  bids: Array<{
    jobPartId?: string;
    amount: number;
    description: string;
    estimatedDays?: number;
  }>;
}) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate input
  const parsed = wizardBidSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { jobId, bids } = parsed.data;

  // Get business for current user
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  // Verify job exists and is open
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status, consumer_id, is_multi_part")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.status !== "open" && job.status !== "in_progress") {
    return { error: "Oppdraget er ikke lenger åpent for anbud" };
  }

  // For multi-part bids, validate each part
  for (const bid of bids) {
    if (bid.jobPartId) {
      // Verify part belongs to job and is open
      const { data: part } = await supabase
        .from("job_parts")
        .select("id, status, category_id")
        .eq("id", bid.jobPartId)
        .eq("job_id", jobId)
        .single();

      if (!part) return { error: "Deljobben finnes ikke" };
      if (part.status !== "open") {
        return { error: "Denne deljobben er ikke lenger åpen for anbud" };
      }

      // Category restriction: business must have matching category
      const { data: catMatch } = await supabase
        .from("business_categories")
        .select("category_id")
        .eq("business_id", business.id)
        .eq("category_id", part.category_id)
        .maybeSingle();

      if (!catMatch) {
        return { error: "Ditt fagområde dekker ikke denne deljobben" };
      }

      // Check for duplicate bid on this part
      const { data: existingBid } = await supabase
        .from("bids")
        .select("id")
        .eq("job_id", jobId)
        .eq("business_id", business.id)
        .eq("job_part_id", bid.jobPartId)
        .maybeSingle();

      if (existingBid) {
        return { error: "Du har allerede gitt anbud på denne deljobben" };
      }
    } else {
      // Non-part bid: check for duplicate
      const { data: existingBid } = await supabase
        .from("bids")
        .select("id")
        .eq("job_id", jobId)
        .eq("business_id", business.id)
        .is("job_part_id", null)
        .maybeSingle();

      if (existingBid) {
        return { error: "Du har allerede gitt anbud på denne jobben" };
      }
    }
  }

  // Build bid rows for batch insert
  const bidRows = bids.map((bid) => ({
    job_id: jobId,
    job_part_id: bid.jobPartId ?? null,
    business_id: business.id,
    amount: bid.amount,
    description: bid.description,
    estimated_days: bid.estimatedDays ?? null,
  }));

  // Insert all bids at once
  const { data: insertedBids, error: insertError } = await supabase
    .from("bids")
    .insert(bidRows)
    .select("id, job_part_id, amount, description, estimated_days");

  if (insertError || !insertedBids) {
    console.error("submitWizardBid insert error:", insertError);
    return { error: "Kunne ikke sende anbud. Prøv igjen." };
  }

  // Find or create conversation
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
      // If multiple bids, insert a bid_summary message
      if (insertedBids.length > 1) {
        // Fetch category names for each part
        const partIds = insertedBids
          .map((b) => b.job_part_id)
          .filter((id): id is string => id !== null);

        let partCategoryMap: Record<string, string> = {};
        if (partIds.length > 0) {
          const { data: parts } = await supabase
            .from("job_parts")
            .select("id, category_id, categories!job_parts_category_id_fkey(name)")
            .in("id", partIds);

          if (parts) {
            for (const part of parts) {
              const cat = part.categories as unknown as { name: string } | null;
              partCategoryMap[part.id] = cat?.name ?? "Ukjent kategori";
            }
          }
        }

        const totalAmount = insertedBids.reduce((sum, b) => sum + b.amount, 0);
        const bidSummaryContent = JSON.stringify({
          totalAmount,
          bidCount: insertedBids.length,
          bids: insertedBids.map((b) => ({
            partName: b.job_part_id
              ? partCategoryMap[b.job_part_id] ?? "Ukjent kategori"
              : "Hovedjobb",
            amount: b.amount,
          })),
        });

        await supabase.from("messages").insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: bidSummaryContent,
          message_type: "bid_summary",
        });
      }

      // Insert individual bid messages
      // Fetch category names for parts if not already fetched
      let partCategoryNames: Record<string, string> = {};
      const allPartIds = insertedBids
        .map((b) => b.job_part_id)
        .filter((id): id is string => id !== null);

      if (allPartIds.length > 0) {
        const { data: parts } = await supabase
          .from("job_parts")
          .select("id, category_id, categories!job_parts_category_id_fkey(name)")
          .in("id", allPartIds);

        if (parts) {
          for (const part of parts) {
            const cat = part.categories as unknown as { name: string } | null;
            partCategoryNames[part.id] = cat?.name ?? "Ukjent kategori";
          }
        }
      }

      const bidMessages = insertedBids.map((b) => ({
        conversation_id: conversationId!,
        sender_id: user.id,
        content: JSON.stringify({
          bidId: b.id,
          amount: b.amount,
          estimatedDays: b.estimated_days ?? null,
          description: b.description,
          partCategoryName: b.job_part_id
            ? partCategoryNames[b.job_part_id] ?? "Ukjent kategori"
            : null,
        }),
        message_type: "bid",
      }));

      await supabase.from("messages").insert(bidMessages);
    }
  } catch (convError) {
    console.error("submitWizardBid conversation error:", convError);
  }

  revalidatePath(`/finn-jobber/${jobId}`);
  revalidatePath("/mine-anbud");
  revalidatePath("/meldinger");
  revalidatePath("/dashboard");
  return { success: true, conversationId };
}
