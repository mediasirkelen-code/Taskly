import { createDashboardClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MessageThread } from "@/components/messaging/message-thread";
import { MessageInput } from "@/components/messaging/message-input";
import { ArrowLeft } from "lucide-react";
import type { Message } from "@/components/messaging/message-thread";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: conversationId } = await params;
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch conversation with related data
  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      `
      id, job_id, consumer_id, business_id,
      jobs(id, title),
      profiles!conversations_consumer_id_fkey(id, full_name, avatar_url),
      businesses!conversations_business_id_fkey(id, profile_id, company_name, profiles(id, full_name, avatar_url))
    `
    )
    .eq("id", conversationId)
    .single();

  if (!conversation) notFound();

  const jobs = conversation.jobs as unknown as {
    id: string;
    title: string;
  } | null;

  const consumerProfile = conversation.profiles as unknown as {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;

  const businessData = conversation.businesses as unknown as {
    id: string;
    profile_id: string;
    company_name: string;
    profiles: {
      id: string;
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  } | null;

  // Determine if current user is the business or consumer
  const isBusiness = businessData?.profile_id === user.id;
  const isConsumer = conversation.consumer_id === user.id;

  if (!isBusiness && !isConsumer) {
    redirect("/meldinger");
  }

  // Determine other party
  let otherName: string;
  let otherAvatar: string | null;

  if (isBusiness) {
    otherName = consumerProfile?.full_name ?? "Ukjent bruker";
    otherAvatar = consumerProfile?.avatar_url ?? null;
  } else {
    otherName = businessData?.company_name ?? "Ukjent bedrift";
    otherAvatar = businessData?.profiles?.avatar_url ?? null;
  }

  // Fetch all messages
  const { data: messagesData } = await supabase
    .from("messages")
    .select("id, sender_id, content, is_read, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  const messages: Message[] = (messagesData ?? []).map((m) => ({
    id: m.id,
    sender_id: m.sender_id,
    content: m.content,
    is_read: m.is_read,
    created_at: m.created_at,
  }));

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col rounded-xl border">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Button
          variant="ghost"
          size="icon-sm"
          asChild
          className="shrink-0 lg:hidden"
        >
          <Link href="/meldinger">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Tilbake</span>
          </Link>
        </Button>

        <Avatar size="default" className="shrink-0">
          <AvatarImage src={otherAvatar ?? undefined} alt={otherName} />
          <AvatarFallback>{getInitials(otherName)}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{otherName}</p>
          {jobs && (
            <Link
              href={`/finn-jobber/${jobs.id}`}
              className="truncate text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              {jobs.title}
            </Link>
          )}
        </div>
      </div>

      {/* Message thread */}
      <MessageThread
        conversationId={conversationId}
        initialMessages={messages}
        currentUserId={user.id}
        otherName={otherName}
        otherAvatar={otherAvatar}
      />

      {/* Message input */}
      <MessageInput conversationId={conversationId} />
    </div>
  );
}
