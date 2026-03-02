import { Badge } from "@/components/ui/badge";
import type { BidStatus } from "@/types/database";

const STATUS_CONFIG: Record<
  BidStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Venter", variant: "outline" },
  accepted: { label: "Akseptert", variant: "default" },
  rejected: { label: "Avslått", variant: "destructive" },
  withdrawn: { label: "Trukket tilbake", variant: "secondary" },
};

export function BidStatusBadge({ status }: { status: BidStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
