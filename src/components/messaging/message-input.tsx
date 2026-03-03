"use client";

import { useState, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { sendMessage } from "@/lib/actions/messages";
import { toast } from "sonner";
import { useRealtimeMessenger } from "./realtime-messenger-provider";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 2000;

export function MessageInput({
  conversationId,
}: {
  conversationId: string;
}) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const { sendTypingEvent } = useRealtimeMessenger();

  const charCount = content.length;
  const isNearLimit = charCount > MAX_LENGTH * 0.85;
  const isOverLimit = charCount > MAX_LENGTH;

  function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed || isOverLimit) return;

    const previousContent = content;
    setContent("");

    startTransition(async () => {
      const result = await sendMessage(conversationId, trimmed);
      if (result.error) {
        setContent(previousContent);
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
    <div className="border-t border-sand-200/60 bg-sand-50 px-4 pb-4 pt-3">
      <div className="flex items-end gap-2 rounded-2xl border border-sand-200 bg-sand-50/80 px-3 py-2 transition-colors focus-within:border-teal-300 focus-within:ring-2 focus-within:ring-teal-100">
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
          className="min-h-10 max-h-32 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 text-[13.5px]"
          rows={1}
        />
        <button
          onClick={handleSubmit}
          disabled={isPending || !content.trim() || isOverLimit}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200",
            content.trim() && !isOverLimit
              ? "bg-teal-700 text-white shadow-md shadow-teal-900/20 hover:bg-teal-600 hover:scale-105 active:scale-95"
              : "bg-sand-200 text-muted-foreground/50"
          )}
          aria-label="Send melding"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>
      {/* Character counter */}
      {isNearLimit && (
        <p className={cn(
          "mt-1.5 text-right text-[11px] font-medium",
          isOverLimit ? "text-red-500" : "text-amber-500"
        )}>
          {charCount}/{MAX_LENGTH}
        </p>
      )}
    </div>
  );
}
