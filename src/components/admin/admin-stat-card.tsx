import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: { value: string; positive: boolean };
  variant?: "teal" | "terracotta" | "danger";
  badge?: string;
  className?: string;
  onClick?: () => void;
}

const variantStyles = {
  teal: "bg-teal-700/5",
  terracotta: "bg-terracotta-600/8",
  danger: "bg-red-50",
};

const iconStyles = {
  teal: "text-teal-700",
  terracotta: "text-terracotta-600",
  danger: "text-red-600",
};

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  trend,
  variant = "teal",
  badge,
  className,
  onClick,
}: AdminStatCardProps) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      onClick={onClick}
      className={cn(
        "rounded-xl border border-teal-900/6 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
        onClick && "cursor-pointer text-left w-full",
        className
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg",
            variantStyles[variant]
          )}
        >
          <Icon className={cn("h-4 w-4", iconStyles[variant])} />
        </div>
        {trend && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-xs font-semibold",
              trend.positive ? "text-green-700" : "text-red-600"
            )}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className={cn("h-3 w-3", !trend.positive && "rotate-180")}
            >
              <path
                fillRule="evenodd"
                d="M12.577 4.878a.75.75 0 0 1 .919-.53l4.78 1.281a.75.75 0 0 1 .531.919l-1.281 4.78a.75.75 0 0 1-1.449-.387l.81-3.022a19.407 19.407 0 0 0-5.594 5.203.75.75 0 0 1-1.139.093L7 10.06l-4.72 4.72a.75.75 0 0 1-1.06-1.061l5.25-5.25a.75.75 0 0 1 1.06 0l3.074 3.073a20.923 20.923 0 0 1 5.545-4.931l-3.042.815a.75.75 0 0 1-.53-.919Z"
                clipRule="evenodd"
              />
            </svg>
            {trend.value}
          </span>
        )}
        {badge && (
          <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
            {badge}
          </span>
        )}
      </div>
      <div
        className={cn(
          "text-2xl font-bold tracking-tight",
          variant === "danger" ? "text-red-600" : "text-teal-950"
        )}
        style={{ fontFeatureSettings: "'tnum'" }}
      >
        {value}
      </div>
      <div className="mt-0.5 text-xs text-gray-500">{label}</div>
    </Component>
  );
}
