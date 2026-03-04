"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

type InlineBidFormProps = {
  conversationId: string;
  jobId: string;
  onSubmitted?: () => void;
};

export function InlineBidForm({ conversationId, jobId, onSubmitted }: InlineBidFormProps) {
  const [expanded, setExpanded] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!expanded) {
    return (
      <Button
        variant="default"
        className="w-full"
        onClick={() => setExpanded(true)}
      >
        Send anbud
      </Button>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const { submitBidFromChat } = await import("@/lib/actions/bids");
      const result = await submitBidFromChat({
        conversationId,
        jobId,
        amount: Number(amount),
        description,
        estimatedDays: estimatedDays ? Number(estimatedDays) : undefined,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Anbud sendt!");
      setExpanded(false);
      onSubmitted?.();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="bid-amount" className="text-xs">Beløp (kr) *</Label>
        <Input
          id="bid-amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="F.eks. 15000"
          min={1}
          required
          className="h-9"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bid-desc" className="text-xs">Beskrivelse *</Label>
        <Textarea
          id="bid-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Beskriv hva du kan tilby..."
          className="min-h-20 resize-none text-sm"
          minLength={10}
          maxLength={1000}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bid-days" className="text-xs">Estimerte dager</Label>
        <Input
          id="bid-days"
          type="number"
          value={estimatedDays}
          onChange={(e) => setEstimatedDays(e.target.value)}
          placeholder="F.eks. 5"
          min={1}
          className="h-9"
        />
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setExpanded(false)}
          disabled={isPending}
          className="flex-1"
        >
          Avbryt
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending || !amount || !description}
          className="flex-1"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Send anbud"
          )}
        </Button>
      </div>
    </form>
  );
}
