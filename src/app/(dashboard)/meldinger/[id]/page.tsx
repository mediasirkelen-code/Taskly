import { createDashboardClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Info, MoreHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MessageThread } from "@/components/messaging/message-thread";
import { MessageInput } from "@/components/messaging/message-input";
import { TypingIndicator } from "@/components/messaging/typing-indicator";
import { ConversationContextPanel } from "@/components/messaging/conversation-context-panel";
import { cn } from "@/lib/utils";
import type { Message } from "@/components/messaging/message-thread";

const statusLabel: Record<string, string> = {
  open: "Aktiv",
  in_progress: "I gang",
  completed: "Fullført",
  cancelled: "Kansellert",
  pending: "Venter",
  accepted: "Akseptert",
  rejected: "Avslått",
  withdrawn: "Trukket",
};

const statusColors: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-800",
  in_progress: "bg-amber-100 text-amber-800",
  completed: "bg-muted text-foreground",
  cancelled: "bg-red-100 text-red-800",
  accepted: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  pending: "bg-amber-100 text-amber-800",
  withdrawn: "bg-muted text-muted-foreground",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
        statusColors[status] ?? "bg-muted text-muted-foreground"
      )}
    >
      {statusLabel[status] ?? status}
    </span>
  );
}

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
      jobs(id, title, description, city, budget_min, budget_max, status, category_id, categories(name)),
      profiles!conversations_consumer_id_fkey(id, full_name, avatar_url, created_at),
      businesses!conversations_business_id_fkey(id, profile_id, company_name, avg_rating, total_reviews, is_verified, profiles!businesses_profile_id_fkey(id, full_name, avatar_url))
    `
    )
    .eq("id", conversationId)
    .single();

  if (!conversation) notFound();

  const job = conversation.jobs as unknown as {
    id: string;
    title: string;
    description: string | null;
    city: string | null;
    budget_min: number | null;
    budget_max: number | null;
    status: string;
    category_id: string | null;
    categories: { name: string } | null;
  } | null;

  const consumerProfile = conversation.profiles as unknown as {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
  } | null;

  const businessData = conversation.businesses as unknown as {
    id: string;
    profile_id: string;
    company_name: string;
    avg_rating: number;
    total_reviews: number;
    is_verified: boolean;
    profiles: {
      id: string;
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  } | null;

  const isBusiness = businessData?.profile_id === user.id;
  const isConsumer = conversation.consumer_id === user.id;

  if (!isBusiness && !isConsumer) {
    redirect("/meldinger");
  }

  const otherName = isBusiness
    ? (consumerProfile?.full_name ?? "Ukjent bruker")
    : (businessData?.company_name ?? "Ukjent bedrift");
  const otherAvatar = isBusiness
    ? (consumerProfile?.avatar_url ?? null)
    : (businessData?.profiles?.avatar_url ?? null);

  // Fetch bid for this conversation
  const { data: bid } = businessData
    ? await supabase
        .from("bids")
        .select("id, amount, description, estimated_days, status")
        .eq("job_id", conversation.job_id)
        .eq("business_id", businessData.id)
        .maybeSingle()
    : { data: null };

  // Fetch messages including message_type
  const { data: messagesData } = await supabase
    .from("messages")
    .select("id, sender_id, content, is_read, created_at, message_type")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  const messages: Message[] = (messagesData ?? []).map((m) => ({
    id: m.id,
    sender_id: m.sender_id,
    content: m.content,
    is_read: m.is_read,
    created_at: m.created_at,
    message_type: m.message_type ?? "text",
  }));

  const contextData = {
    job: job
      ? {
          id: job.id,
          title: job.title,
          description: job.description,
          city: job.city,
          budgetMin: job.budget_min,
          budgetMax: job.budget_max,
          status: job.status,
          categoryName: job.categories?.name ?? null,
        }
      : null,
    bid: bid
      ? {
          amount: Number(bid.amount),
          estimatedDays: bid.estimated_days,
          description: bid.description,
          status: bid.status,
        }
      : null,
    otherParty: {
      name: otherName,
      avatar: otherAvatar,
      isBusiness: !isBusiness,
      rating: !isBusiness ? (businessData?.avg_rating ?? 0) : 0,
      totalReviews: !isBusiness ? (businessData?.total_reviews ?? 0) : 0,
      isVerified: !isBusiness ? (businessData?.is_verified ?? false) : false,
      profileUrl: !isBusiness && businessData
        ? `/bedrift/${businessData.id}`
        : null,
    },
    conversationId,
    jobId: conversation.job_id,
    isBusiness,
  };

  return (
    <div className="flex h-full">
      {/* Chat column */}
      <div className="flex flex-1 min-w-0 flex-col">
        {/* Chat header */}
        <div className="flex items-center gap-3 border-b bg-background px-4 py-3">
          <Link
            href="/meldinger"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-muted transition-colors lg:hidden"
            aria-label="Tilbake til samtaler"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage src={otherAvatar ?? undefined} alt={otherName} />
            <AvatarFallback className="text-xs">
              {getInitials(otherName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold">{otherName}</p>
              {job && (
                <StatusBadge status={job.status} />
              )}
            </div>
            {job && (
              <p className="truncate text-xs text-muted-foreground">
                {job.title}
              </p>
            )}
          </div>
          {/* Context panel toggle for non-xl screens */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors xl:hidden"
                aria-label="Vis detaljer"
              >
                <Info className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-0 overflow-y-auto">
              <ConversationContextPanel {...contextData} />
            </SheetContent>
          </Sheet>
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors"
            aria-label="Flere valg"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <MessageThread
          conversationId={conversationId}
          initialMessages={messages}
          currentUserId={user.id}
          otherName={otherName}
          otherAvatar={otherAvatar}
          bidStatus={bid?.status ?? null}
        />

        <TypingIndicator conversationId={conversationId} />

        {/* Input */}
        <MessageInput conversationId={conversationId} />
      </div>

      {/* Context panel (desktop only) */}
      <div className="hidden w-72 shrink-0 border-l overflow-y-auto xl:block xl:w-80 motion-safe:animate-in motion-safe:slide-in-from-right motion-safe:duration-300">
        <ConversationContextPanel {...contextData} />
      </div>
    </div>
  );
}
