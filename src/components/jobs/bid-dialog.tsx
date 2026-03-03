"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitBid } from "@/lib/actions/bids";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function BidDialog({
  jobId,
  jobTitle,
  open,
  onOpenChange,
}: {
  jobId: string;
  jobTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await submitBid(jobId, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Anbud sendt!");
      onOpenChange(false);
      if (result.conversationId) {
        router.push(`/meldinger/${result.conversationId}`);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send anbud</DialogTitle>
          <DialogDescription>
            Gi et tilbud på &quot;{jobTitle}&quot;
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Beløp (kr) *</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              min={1}
              required
              placeholder="F.eks. 15000"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="description">Beskrivelse *</Label>
            <Textarea
              id="description"
              name="description"
              required
              minLength={10}
              maxLength={1000}
              placeholder="Beskriv hva du kan tilby, din erfaring, og estimert tidsramme..."
              rows={4}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="estimated_days">Estimerte dager</Label>
            <Input
              id="estimated_days"
              name="estimated_days"
              type="number"
              min={1}
              placeholder="F.eks. 5"
              className="mt-1.5"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Avbryt
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send anbud
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
