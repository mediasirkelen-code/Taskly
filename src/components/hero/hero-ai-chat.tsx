"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_PREFILL_KEY, type HeroPrefillData } from "@/types/hero-prefill";
import { allCategories } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/category-icon";

type ParseResult = {
  categories: string[];
  title: string;
  description: string;
};

export function HeroAiSearch() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [showPanel, setShowPanel] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    setIsLoading(true);
    setError(null);
    setShowPanel(true);

    try {
      const res = await fetch("/api/ai/chat-hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Noe gikk galt");
      }

      const data: ParseResult = await res.json();

      if (data.categories.length === 0) {
        setError("Kunne ikke tolke beskrivelsen. Prøv å beskrive jobben litt mer detaljert.");
        setResult(null);
        return;
      }

      setResult(data);
      setSelectedSlugs(new Set(data.categories));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Noe gikk galt. Prøv igjen.");
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }

  function handleCreateJob() {
    if (!result) return;

    const prefill: HeroPrefillData = {
      categorySlugs: Array.from(selectedSlugs),
      title: result.title,
      description: result.description,
    };

    sessionStorage.setItem(HERO_PREFILL_KEY, JSON.stringify(prefill));
    router.push("/opprett-jobb?prefilled=1");
  }

  return (
    <div className="space-y-2">
      {/* Input bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-0 rounded-[14px] bg-white p-2 shadow-2xl shadow-black/20"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (!showPanel && e.target.value.trim()) {
              setShowPanel(true);
            }
          }}
          placeholder="Hva trenger du hjelp med?"
          aria-label="Hva trenger du hjelp med?"
          className="w-full bg-transparent px-4 text-base text-navy-950 outline-none placeholder:text-muted-navy"
        />
        {input.trim() && (
          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 shrink-0 rounded-[10px] px-5 bg-coral-600 text-white font-bold hover:bg-coral-500 shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowRight className="size-4" />
            )}
          </Button>
        )}
      </form>

      {/* Results panel */}
      {showPanel && (
        <div className="rounded-[14px] bg-white p-4 shadow-lg shadow-black/10 animate-in slide-in-from-top-2 fade-in duration-200">
          {isLoading && !result && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="size-5 animate-spin text-muted-navy" />
            </div>
          )}

          {error && !isLoading && (
            <p className="text-sm text-coral-700 text-center py-4">{error}</p>
          )}

          {result && !isLoading && (
            <div className="space-y-3">
              {/* Category chips */}
              <div className="flex flex-wrap gap-2">
                {result.categories.map((slug) => {
                  const cat = allCategories.find((c) => c.slug === slug);
                  if (!cat) return null;
                  const isSelected = selectedSlugs.has(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => toggleSlug(slug)}
                      className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? "border-coral-600 bg-coral-50 text-navy-950"
                          : "border-edge bg-white text-muted-navy hover:border-navy-200"
                      }`}
                    >
                      <CategoryIcon
                        slug={slug}
                        name={cat.name}
                        size={16}
                        className="shrink-0"
                      />
                      <span className="text-sm font-medium">
                        {cat.name}
                      </span>
                      {isSelected && (
                        <Check className="size-3.5 shrink-0 text-coral-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Title */}
              {result.title && (
                <p className="text-sm font-semibold text-navy-950">
                  {result.title}
                </p>
              )}

              {/* CTA */}
              {selectedSlugs.size > 0 && (
                <Button
                  onClick={handleCreateJob}
                  className="w-full h-11 rounded-[10px] bg-coral-600 text-white text-sm font-bold hover:bg-coral-500 shadow-[0_4px_14px_rgba(208,90,78,0.25)]"
                >
                  Opprett jobb
                  <ArrowRight className="size-4 ml-1.5" />
                </Button>
              )}
            </div>
          )}

          {!isLoading && !result && !error && (
            <p className="text-sm text-muted-navy text-center py-4">
              Trykk enter for å søke
            </p>
          )}
        </div>
      )}
    </div>
  );
}
