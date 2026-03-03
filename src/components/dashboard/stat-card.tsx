import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  icon: _Icon,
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
    <Card className={cn("p-0", className)}>
      <CardContent className="p-5">
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
