"use client";

import { useQueryState } from "nuqs";
import { cn } from "@/lib/utils";
import type { BillingInterval } from "@/data/pricing";

export function PricingToggle({
  onChange,
}: {
  onChange?: (interval: BillingInterval) => void;
}) {
  const [interval, setInterval] = useQueryState("intervall", {
    defaultValue: "monthly" as BillingInterval,
    parse: (v) => (v === "yearly" ? "yearly" : "monthly") as BillingInterval,
  });

  function toggle(value: BillingInterval) {
    setInterval(value);
    onChange?.(value);
  }

  return (
    <div className="inline-flex items-center rounded-full bg-secondary p-1">
      <button
        onClick={() => toggle("monthly")}
        className={cn(
          "rounded-full px-5 py-2 text-sm font-medium transition-all cursor-pointer",
          interval === "monthly"
            ? "bg-white text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        Månedlig
      </button>
      <button
        onClick={() => toggle("yearly")}
        className={cn(
          "rounded-full px-5 py-2 text-sm font-medium transition-all cursor-pointer",
          interval === "yearly"
            ? "bg-white text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        Årlig
        <span className="ml-1.5 text-xs font-semibold text-rose-600">
          Spar 20%
        </span>
      </button>
    </div>
  );
}
