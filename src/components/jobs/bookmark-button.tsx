"use client";

import { useOptimistic, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleBookmark } from "@/lib/actions/bookmarks";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  jobId,
  initialBookmarked,
}: {
  jobId: string;
  initialBookmarked: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [optimisticBookmarked, setOptimisticBookmarked] = useOptimistic(
    initialBookmarked
  );

  function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    startTransition(async () => {
      setOptimisticBookmarked(!optimisticBookmarked);
      await toggleBookmark(jobId);
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      onClick={handleToggle}
      disabled={isPending}
      className="shrink-0"
      aria-label={optimisticBookmarked ? "Fjern bokmerke" : "Lagre jobb"}
    >
      <Bookmark
        className={cn(
          "h-4 w-4 transition-colors",
          optimisticBookmarked
            ? "fill-primary text-primary"
            : "text-muted-foreground"
        )}
      />
    </Button>
  );
}
