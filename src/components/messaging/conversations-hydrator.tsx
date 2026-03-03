"use client";

import { useEffect } from "react";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
import type { ConversationItem } from "@/lib/actions/messages";

export function ConversationsHydrator({
  conversations,
}: {
  conversations: ConversationItem[];
}) {
  const { hydrateConversations } = useRealtimeMessenger();

  useEffect(() => {
    hydrateConversations(conversations);
  }, [conversations, hydrateConversations]);

  return null;
}
