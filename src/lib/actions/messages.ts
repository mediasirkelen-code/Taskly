"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { messageSchema } from "@/lib/validations";

export async function sendMessage(conversationId: string, content: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate content
  const result = messageSchema.safeParse({ content });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Verify user is a participant in this conversation
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, consumer_id, business_id")
    .eq("id", conversationId)
    .single();

  if (!conversation) return { error: "Samtale ikke funnet" };

  // Check if user is the consumer
  const isConsumer = conversation.consumer_id === user.id;

  // Check if user is the business owner
  let isBusiness = false;
  if (!isConsumer) {
    const { data: business } = await supabase
      .from("businesses")
      .select("profile_id")
      .eq("id", conversation.business_id)
      .single();

    isBusiness = business?.profile_id === user.id;
  }

  if (!isConsumer && !isBusiness) {
    return { error: "Ingen tilgang til denne samtalen" };
  }

  // Insert message
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    content: result.data.content,
  });

  if (error) {
    console.error("sendMessage error:", error);
    return { error: "Kunne ikke sende melding. Prøv igjen." };
  }

  revalidatePath("/meldinger");
  revalidatePath(`/meldinger/${conversationId}`);
  return { success: true };
}

export async function startConversation(jobId: string): Promise<{
  conversationId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) return { error: "Ingen bedriftsprofil funnet" };

  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdraget finnes ikke" };
  if (job.consumer_id === user.id) return { error: "Du kan ikke sende melding til deg selv" };

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", jobId)
    .eq("consumer_id", job.consumer_id)
    .eq("business_id", business.id)
    .maybeSingle();

  if (existing) return { conversationId: existing.id };

  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      job_id: jobId,
      consumer_id: job.consumer_id,
      business_id: business.id,
    })
    .select("id")
    .single();

  if (error) {
    console.error("startConversation error:", error);
    return { error: "Kunne ikke opprette samtale" };
  }

  revalidatePath("/meldinger");
  return { conversationId: conv.id };
}

export type ConversationItem = {
  id: string;
  jobTitle: string;
  jobId: string;
  jobStatus: string;
  otherName: string;
  otherAvatar: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

export type GroupedConversations = {
  jobId: string;
  jobTitle: string;
  jobStatus: string;
  conversations: ConversationItem[];
};

export async function getConversations(): Promise<{
  data?: ConversationItem[];
  grouped?: GroupedConversations[];
  error?: string;
}> {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Check if user is a business
  const { data: business } = await supabase
    .from("businesses")
    .select("id, profile_id")
    .eq("profile_id", user.id)
    .maybeSingle();

  const isBusiness = !!business;

  // Fetch conversations with joins
  const { data: conversations, error } = await supabase
    .from("conversations")
    .select(
      `
      id, job_id, consumer_id, business_id, last_message_at, created_at,
      jobs(id, title, status),
      profiles!conversations_consumer_id_fkey(full_name, avatar_url),
      businesses!conversations_business_id_fkey(profile_id, company_name, profiles!businesses_profile_id_fkey(full_name, avatar_url))
    `
    )
    .or(
      isBusiness
        ? `business_id.eq.${business.id}`
        : `consumer_id.eq.${user.id}`
    )
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("getConversations error:", JSON.stringify(error, null, 2));
    return { error: "Kunne ikke hente samtaler" };
  }

  // Build the result with last message and unread counts
  const items: ConversationItem[] = await Promise.all(
    (conversations ?? []).map(async (conv) => {
      const jobs = conv.jobs as unknown as { id: string; title: string; status: string } | null;
      const consumerProfile = conv.profiles as unknown as {
        full_name: string | null;
        avatar_url: string | null;
      } | null;
      const businessData = conv.businesses as unknown as {
        profile_id: string;
        company_name: string;
        profiles: { full_name: string | null; avatar_url: string | null } | null;
      } | null;

      // Determine other party name and avatar
      let otherName: string;
      let otherAvatar: string | null;

      if (isBusiness) {
        // Current user is business, other party is consumer
        otherName = consumerProfile?.full_name ?? "Ukjent bruker";
        otherAvatar = consumerProfile?.avatar_url ?? null;
      } else {
        // Current user is consumer, other party is business
        otherName = businessData?.company_name ?? "Ukjent bedrift";
        otherAvatar = businessData?.profiles?.avatar_url ?? null;
      }

      // Fetch last message
      const { data: lastMsg } = await supabase
        .from("messages")
        .select("content, created_at, message_type")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      const lastMessagePreview =
        lastMsg?.message_type === "bid"
          ? "Nytt anbud sendt"
          : lastMsg?.content ?? null;

      // Fetch unread count
      const { count: unreadCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", conv.id)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      return {
        id: conv.id,
        jobTitle: jobs?.title ?? "Ukjent oppdrag",
        jobId: jobs?.id ?? "",
        jobStatus: jobs?.status ?? "open",
        otherName,
        otherAvatar,
        lastMessage: lastMessagePreview,
        lastMessageAt: lastMsg?.created_at ?? conv.last_message_at ?? conv.created_at,
        unreadCount: unreadCount ?? 0,
      };
    })
  );

  // Group by job
  const jobMap = new Map<string, GroupedConversations>();
  for (const item of items) {
    const existing = jobMap.get(item.jobId);
    if (existing) {
      existing.conversations.push(item);
    } else {
      jobMap.set(item.jobId, {
        jobId: item.jobId,
        jobTitle: item.jobTitle,
        jobStatus: item.jobStatus,
        conversations: [item],
      });
    }
  }

  const grouped = Array.from(jobMap.values());

  return { data: items, grouped };
}

export async function markAsRead(conversationId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  const { error } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("conversation_id", conversationId)
    .eq("is_read", false)
    .neq("sender_id", user.id);

  if (error) {
    console.error("markAsRead error:", error);
    return { error: "Kunne ikke markere meldinger som lest" };
  }

  revalidatePath("/meldinger");
  return { success: true };
}
