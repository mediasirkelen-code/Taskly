"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TAB_OPTIONS = [
  { value: "alle", label: "Alle" },
  { value: "active", label: "Aktive" },
  { value: "completed", label: "Fullf\u00f8rte" },
  { value: "cancelled", label: "Kansellerte" },
] as const;

export function MineJobberTabs({
  activeStatus,
  counts,
}: {
  activeStatus: string;
  counts: { alle: number; active: number; completed: number; cancelled: number };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "alle") {
      params.delete("status");
    } else {
      params.set("status", value);
    }
    router.push(`/mine-jobber?${params.toString()}`);
  };

  return (
    <div className="flex gap-1 border-b">
      {TAB_OPTIONS.map((tab) => {
        const count = counts[tab.value as keyof typeof counts];
        const isActive = activeStatus === tab.value;
        return (
          <button
            key={tab.value}
            onClick={() => handleTabChange(tab.value)}
            className={cn(
              "relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {count}
              </span>
            )}
            {/* Active indicator */}
            {isActive && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
}
