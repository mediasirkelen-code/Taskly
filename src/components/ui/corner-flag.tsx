import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CornerFlagProps {
  icon?: React.ReactNode;
  size?: "sm" | "default" | "lg";
  className?: string;
}

const sizeConfig = {
  sm: { px: 36, iconPos: "top-[4px] right-[3px]", iconSize: "size-3" },
  default: { px: 48, iconPos: "top-[6px] right-[5px]", iconSize: "size-3.5" },
  lg: { px: 56, iconPos: "top-[8px] right-[6px]", iconSize: "size-4" },
};

export function CornerFlag({
  icon,
  size = "default",
  className,
}: CornerFlagProps) {
  const s = sizeConfig[size];

  return (
    <>
      <div
        className={cn("absolute top-0 right-0 h-0 w-0", className)}
        style={{
          borderStyle: "solid",
          borderWidth: `0 ${s.px}px ${s.px}px 0`,
          borderColor: "transparent var(--color-navy-600) transparent transparent",
        }}
        aria-hidden="true"
      />
      <div className={cn("absolute", s.iconPos)} aria-hidden="true">
        {icon ?? <Check className={cn(s.iconSize, "text-white")} strokeWidth={2.5} />}
      </div>
    </>
  );
}
