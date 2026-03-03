"use client";

import { useState, useTransition } from "react";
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
    <div className="bg-sand-100/40 px-4 pb-4 pt-2">
      <div className="flex items-end gap-2 rounded-2xl border border-sand-200 bg-sand-50 px-3 py-2">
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
          className="min-h-10 max-h-32 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
          rows={1}
        />
        <button
          onClick={handleSubmit}
          disabled={isPending || !content.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-40"
          aria-label="Send melding"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
