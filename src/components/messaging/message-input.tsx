"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { sendMessage } from "@/lib/actions/messages";
import { toast } from "sonner";
import { useRealtimeMessenger } from "./realtime-messenger-provider";

export function MessageInput({
  conversationId,
}: {
  conversationId: string;
}) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const { sendTypingEvent } = useRealtimeMessenger();

  function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed) return;

    const previousContent = content;
    setContent(""); // Optimistic clear

    startTransition(async () => {
      const result = await sendMessage(conversationId, trimmed);
      if (result.error) {
        setContent(previousContent); // Restore on error
        toast.error(result.error);
      }
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="flex items-end gap-2 border-t p-4">
      <Textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          if (e.target.value.trim()) {
            sendTypingEvent(conversationId);
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder="Skriv en melding..."
        disabled={isPending}
        className="min-h-10 max-h-32 resize-none"
        rows={1}
      />
      <Button
        onClick={handleSubmit}
        disabled={isPending || !content.trim()}
        size="icon"
        className="shrink-0"
      >
        <Send className="h-4 w-4" />
        <span className="sr-only">Send melding</span>
      </Button>
    </div>
  );
}
