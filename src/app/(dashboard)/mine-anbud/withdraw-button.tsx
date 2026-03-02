"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { withdrawBid } from "@/lib/actions/bids";
import { toast } from "sonner";
import { Loader2, Undo2 } from "lucide-react";

export function WithdrawButton({ bidId }: { bidId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleWithdraw = () => {
    startTransition(async () => {
      const result = await withdrawBid(bidId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Anbudet er trukket tilbake");
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleWithdraw}
      disabled={isPending}
      className="text-xs text-muted-foreground"
    >
      {isPending ? (
        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
      ) : (
        <Undo2 className="mr-1 h-3 w-3" />
      )}
      Trekk tilbake
    </Button>
  );
}
