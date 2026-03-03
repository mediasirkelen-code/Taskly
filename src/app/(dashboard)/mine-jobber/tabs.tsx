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
    <div className="flex gap-1 rounded-lg bg-muted p-1">
      {TAB_OPTIONS.map((tab) => {
        const count = counts[tab.value as keyof typeof counts];
        return (
          <button
            key={tab.value}
            onClick={() => handleTabChange(tab.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              activeStatus === tab.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs",
                  activeStatus === tab.value
                    ? "bg-primary/10 text-primary"
                    : "bg-muted-foreground/10"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
