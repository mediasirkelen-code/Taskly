import { ShieldCheck, Clock, ShieldX } from "lucide-react";
import type { VerificationStatus } from "@/types/database";

const CONFIG = {
  verified: {
    icon: ShieldCheck,
    label: "Verifisert bedrift",
    className: "bg-navy-50 text-navy-700 border-navy-200",
    iconClassName: "text-navy-600",
  },
  pending: {
    icon: Clock,
    label: "Venter på verifisering",
    className: "bg-coral-50 text-coral-700 border-coral-200",
    iconClassName: "text-coral-600",
  },
  rejected: {
    icon: ShieldX,
    label: "Verifisering avvist",
    className: "bg-coral-50 text-coral-700 border-coral-200",
    iconClassName: "text-coral-600",
  },
} as const;

export function VerificationBadge({
  status,
  size = "default",
}: {
  status: VerificationStatus;
  size?: "default" | "sm";
}) {
  if (status === "none") return null;

  const config = CONFIG[status];
  const Icon = config.icon;

  if (size === "sm") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${config.className}`}
      >
        <Icon className={`h-3 w-3 ${config.iconClassName}`} />
        {config.label}
      </span>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 rounded-[10px] border px-3 py-2 text-sm font-medium ${config.className}`}
    >
      <Icon className={`h-4 w-4 ${config.iconClassName}`} />
      {config.label}
    </div>
  );
}
