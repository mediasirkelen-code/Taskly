import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  icon: Icon,
  value,
  label,
  className,
}: {
  icon?: LucideIcon;
  value: number | string;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border border-sandstone bg-white",
        className
      )}
    >
      {/* Split top bar — 3:1 navy/coral */}
      <div className="flex h-1">
        <div className="flex-[3] bg-navy-600" />
        <div className="flex-1 bg-coral-500" />
      </div>
      <div className="flex items-center gap-3 px-5 py-4">
        {Icon && (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-navy-50 text-navy-600">
            <Icon className="size-5" />
          </div>
        )}
        <div>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="text-sm text-dim">{label}</p>
        </div>
      </div>
    </div>
  );
}
