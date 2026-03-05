"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TAB_OPTIONS = [
  { value: "alle", label: "Alle" },
  { value: "pending", label: "Venter" },
  { value: "accepted", label: "Akseptert" },
  { value: "rejected", label: "Avslått" },
] as const;

export function MineAnbudTabs({
  activeStatus,
  counts,
}: {
  activeStatus: string;
  counts: { alle: number; pending: number; accepted: number; rejected: number };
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
    router.push(`/mine-anbud?${params.toString()}`);
  };

  return (
    <div className="flex gap-1 rounded-lg bg-navy-100 p-[3px]">
      {TAB_OPTIONS.map((tab) => {
        const count = counts[tab.value as keyof typeof counts];
        return (
          <button
            key={tab.value}
            onClick={() => handleTabChange(tab.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors",
              activeStatus === tab.value
                ? "bg-page text-ink shadow-sm"
                : "text-dim hover:text-ink"
            )}
          >
            {tab.label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs",
                  activeStatus === tab.value
                    ? "bg-navy-600/10 text-navy-600"
                    : "bg-navy-100"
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
