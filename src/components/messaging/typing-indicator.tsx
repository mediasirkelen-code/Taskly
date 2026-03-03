"use client";

import { useRealtimeMessenger } from "./realtime-messenger-provider";

export function TypingIndicator({
  conversationId,
}: {
  conversationId: string;
}) {
  const { typingUsers } = useRealtimeMessenger();
  const typing = typingUsers.get(conversationId);

  if (!typing) return null;

  return (
    <div className="px-4 py-1">
      <p className="text-xs text-muted-foreground animate-pulse">
        {typing.name} skriver...
      </p>
    </div>
  );
}
