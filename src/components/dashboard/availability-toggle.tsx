"use client";

import { useState, useTransition } from "react";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateAvailability } from "@/lib/actions/availability";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  {
    value: "available",
    label: "Tilgjengelig",
    description: "Synlig for nye oppdrag",
    color: "bg-emerald-500",
  },
  {
    value: "busy",
    label: "Opptatt",
    description: "Tar ikke nye oppdrag nå",
    color: "bg-amber-500",
  },
  {
    value: "unavailable",
    label: "Utilgjengelig",
    description: "Skjult fra søk",
    color: "bg-red-500",
  },
] as const;

export function AvailabilityToggle({
  currentStatus,
}: {
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();

  const current = STATUS_OPTIONS.find((o) => o.value === status) ?? STATUS_OPTIONS[0];

  function handleSelect(newStatus: string) {
    if (newStatus === status) return;

    const previousStatus = status;
    setStatus(newStatus);

    startTransition(async () => {
      const result = await updateAvailability(newStatus);
      if (result.error) {
        setStatus(previousStatus);
        toast.error(result.error);
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm hover:bg-secondary transition-colors outline-none w-full"
        disabled={isPending}
      >
        <span className={`h-2 w-2 rounded-full ${current.color}`} />
        <span className="font-medium">{current.label}</span>
        <ChevronDown className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {STATUS_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onSelect={() => handleSelect(option.value)}
            className="flex items-start gap-2.5 py-2"
          >
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${option.color}`}
            />
            <div>
              <div className="font-medium">{option.label}</div>
              <div className="text-xs text-muted-foreground">
                {option.description}
              </div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
