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
    <div className="flex items-center gap-1.5 px-4 py-2">
      <span className="text-xs font-medium text-muted-foreground">
        {typing.name}
      </span>
      <span className="flex items-center gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60 motion-safe:animate-bounce"
            style={{ animationDelay: `${i * 150}ms`, animationDuration: "800ms" }}
          />
        ))}
      </span>
    </div>
  );
}
