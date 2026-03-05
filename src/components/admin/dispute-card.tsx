"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn, formatNOK } from "@/lib/utils";
import { AlertTriangle, ArrowRight } from "lucide-react";

interface Dispute {
  id: string;
  job_id: string;
  payment_id: string;
  reason: string;
  description: string | null;
  status: string;
  resolution: string | null;
  resolution_amount: number | null;
  resolved_at: string | null;
  created_at: string;
  jobs: { id: string; title: string; consumer_id: string } | null;
  payments: { id: string; amount: number; platform_fee: number } | null;
  opener: { id: string; full_name: string | null; avatar_url: string | null } | null;
  consumer: { id: string; full_name: string | null; avatar_url: string | null } | null;
}

interface DisputeCardProps {
  dispute: Dispute;
  onResolved: () => void;
}

const RESOLUTION_LABELS: Record<string, string> = {
  released: "Frigitt til mottaker",
  refunded: "Refundert til betaler",
  partially_refunded: "Delvis refundert",
};

const REASON_LABELS: Record<string, string> = {
  not_completed: "Ikke fullfort",
  poor_quality: "Darlig kvalitet",
  not_as_described: "Ikke som beskrevet",
  late_delivery: "For sen levering",
  other: "Annet",
};

export function DisputeCard({ dispute, onResolved }: DisputeCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOpen = dispute.status === "open";
  const escrowAmount = dispute.payments?.amount || 0;

  async function handleResolve() {
    if (!selectedAction) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/disputes/${dispute.id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolution: selectedAction,
          refundAmountNOK:
            selectedAction === "partially_refunded"
              ? parseFloat(refundAmount)
              : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Noe gikk galt");
        return;
      }

      setDialogOpen(false);
      setSelectedAction(null);
      setRefundAmount("");
      onResolved();
    } catch {
      setError("Nettverksfeil");
    } finally {
      setLoading(false);
    }
  }

  function openDialog(action: string) {
    setSelectedAction(action);
    setRefundAmount("");
    setError(null);
    setDialogOpen(true);
  }

  const actionDescriptions: Record<string, string> = {
    released:
      "Pengene frigis til mottakeren (bedriften). Betaleren far ingen refusjon.",
    refunded:
      "Hele belopet refunderes til betaleren (oppdragsgiver). Mottakeren far ingenting.",
    partially_refunded:
      "En del av belopet refunderes til betaleren. Resten frigis til mottakeren.",
  };

  return (
    <>
      <Card className={cn(isOpen && "border-coral-300 bg-coral-50/30")}>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base">
                {dispute.jobs?.title || "Ukjent oppdrag"}
              </CardTitle>
              <p className="mt-1 text-xs text-muted-navy">
                Opprettet{" "}
                {new Date(dispute.created_at).toLocaleDateString("nb-NO", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                className={cn(
                  "text-xs",
                  isOpen
                    ? "bg-coral-100 text-coral-700"
                    : "bg-navy-100 text-navy-700"
                )}
              >
                {isOpen ? "Apen" : "Lost"}
              </Badge>
              <span className="text-sm font-semibold text-navy-950">
                {formatNOK(escrowAmount)}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Parties */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-navy">Oppdragsgiver:</span>
            <span className="font-medium text-navy-950">
              {dispute.consumer?.full_name || "Ukjent"}
            </span>
            <ArrowRight className="h-3 w-3 text-muted-navy" />
            <span className="text-muted-navy">Apnet av:</span>
            <span className="font-medium text-navy-950">
              {dispute.opener?.full_name || "Ukjent"}
            </span>
          </div>

          {/* Reason */}
          <div className="text-sm">
            <span className="text-muted-navy">Grunn: </span>
            <span className="font-medium text-navy-700">
              {REASON_LABELS[dispute.reason] || dispute.reason}
            </span>
          </div>

          {/* Description */}
          {dispute.description && (
            <div className="rounded-lg bg-navy-50 p-3 text-sm text-navy-700">
              {dispute.description}
            </div>
          )}

          {/* Resolution info (for resolved disputes) */}
          {!isOpen && dispute.resolution && (
            <div className="rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm">
              <span className="font-medium text-navy-800">
                {RESOLUTION_LABELS[dispute.resolution] || dispute.resolution}
              </span>
              {dispute.resolution_amount != null && (
                <span className="ml-2 text-navy-700">
                  ({formatNOK(dispute.resolution_amount)})
                </span>
              )}
              {dispute.resolved_at && (
                <span className="ml-2 text-navy-600">
                  &mdash;{" "}
                  {new Date(dispute.resolved_at).toLocaleDateString("nb-NO", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
          )}

          {/* Action buttons (for open disputes) */}
          {isOpen && (
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-navy-600 hover:bg-navy-50"
                onClick={() => openDialog("released")}
              >
                Frigi
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:bg-red-50"
                onClick={() => openDialog("refunded")}
              >
                Refunder
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-coral-600 hover:bg-coral-50"
                onClick={() => openDialog("partially_refunded")}
              >
                Delvis refusjon
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-coral-600" />
              Bekreft handling
            </DialogTitle>
            <DialogDescription>
              {selectedAction && actionDescriptions[selectedAction]}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-lg bg-navy-50 p-3 text-sm">
              <p className="text-muted-navy">Oppdrag</p>
              <p className="font-medium text-navy-950">
                {dispute.jobs?.title || "Ukjent"}
              </p>
              <p className="mt-2 text-muted-navy">Escrow-belop</p>
              <p className="font-medium text-navy-950">
                {formatNOK(escrowAmount)}
              </p>
            </div>

            {selectedAction === "partially_refunded" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-700">
                  Refusjonsbelop (NOK)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={escrowAmount}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder={`Maks ${formatNOK(escrowAmount)}`}
                />
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={loading}
              >
                Avbryt
              </Button>
              <Button
                onClick={handleResolve}
                disabled={
                  loading ||
                  (selectedAction === "partially_refunded" &&
                    (!refundAmount ||
                      parseFloat(refundAmount) <= 0 ||
                      parseFloat(refundAmount) > escrowAmount))
                }
                className={cn(
                  selectedAction === "released" &&
                    "bg-navy-600 hover:bg-navy-700 text-white",
                  selectedAction === "refunded" &&
                    "bg-red-600 hover:bg-red-700 text-white",
                  selectedAction === "partially_refunded" &&
                    "bg-coral-600 hover:bg-coral-700 text-white"
                )}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Behandler...
                  </span>
                ) : selectedAction === "released" ? (
                  "Frigi betaling"
                ) : selectedAction === "refunded" ? (
                  "Refunder betaling"
                ) : (
                  "Bekreft delvis refusjon"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
