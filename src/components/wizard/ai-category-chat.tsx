"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Send, Loader2, Sparkles, X, Check } from "lucide-react";
import { getCategoryBySlug } from "@/data/categories";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  suggestedCategories?: string[];
};

interface AiCategoryChatProps {
  selectedSlugs: string[];
  onToggleSlug: (slug: string) => void;
  onSwitchToManual: () => void;
}

export function AiCategoryChat({
  selectedSlugs,
  onToggleSlug,
  onSwitchToManual,
}: AiCategoryChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hei! Beskriv hva du trenger hjelp med, så foreslår jeg riktige kategorier for jobben din. 🔧",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Build history for API (exclude the initial greeting)
      const history = messages
        .slice(1)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai/chat-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });

      if (!res.ok) {
        throw new Error("API error");
      }

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.response || "Beklager, jeg kunne ikke tolke forespørselen. Prøv igjen med flere detaljer.",
        suggestedCategories: data.suggestedCategories,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Beklager, noe gikk galt. Prøv igjen eller velg kategorier manuelt.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="rounded-[14px] border border-edge bg-white overflow-hidden">
      <div className="flex h-1">
        <div className="flex-[3] bg-navy-600" />
        <div className="flex-1 bg-coral-500" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-edge px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-coral-600" />
          <span className="text-sm font-semibold text-ink">
            AI-assistent
          </span>
        </div>
        <button
          onClick={onSwitchToManual}
          className="text-xs text-navy-600 hover:underline cursor-pointer"
        >
          Velg kategorier manuelt
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="h-72 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((msg, idx) => (
          <div key={idx}>
            <div
              className={cn(
                "max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm",
                msg.role === "user"
                  ? "ml-auto bg-navy-600 text-white"
                  : "bg-page text-ink"
              )}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>

            {/* Category suggestion pills */}
            {msg.suggestedCategories && msg.suggestedCategories.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.suggestedCategories.map((slug) => {
                  const cat = getCategoryBySlug(slug);
                  if (!cat) return null;
                  const isSelected = selectedSlugs.includes(slug);
                  return (
                    <button
                      key={slug}
                      onClick={() => onToggleSlug(slug)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                        isSelected
                          ? "border-coral-600 bg-coral-50 text-coral-700"
                          : "border-edge bg-white text-ink hover:border-navy-600/30"
                      )}
                    >
                      {isSelected ? (
                        <Check className="size-3" />
                      ) : null}
                      {cat.name}
                      {isSelected && <X className="size-3" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-dim">
            <Loader2 className="size-4 animate-spin" />
            Tenker...
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-edge p-3">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Beskriv jobben du trenger hjelp med..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
