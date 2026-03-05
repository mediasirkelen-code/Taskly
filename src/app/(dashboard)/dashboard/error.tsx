"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-[14px] border border-dashed p-12 text-center">
      <AlertTriangle className="mx-auto h-12 w-12 text-coral-600/50" />
      <h3 className="mt-4 text-lg font-semibold">Noe gikk galt</h3>
      <p className="mt-1 text-sm text-dim">
        Kunne ikke laste dashboard. Prøv igjen.
      </p>
      <Button onClick={reset} className="mt-4">
        Prøv igjen
      </Button>
    </div>
  );
}
