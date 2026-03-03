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
      <Card className={cn(isOpen && "border-yellow-300 bg-yellow-50/30")}>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <CardTitle className="text-base">
                {dispute.jobs?.title || "Ukjent oppdrag"}
              </CardTitle>
              <p className="mt-1 text-xs text-gray-500">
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
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700"
                )}
              >
                {isOpen ? "Apen" : "Lost"}
              </Badge>
              <span className="text-sm font-semibold text-gray-900">
                {formatNOK(escrowAmount)}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Parties */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Oppdragsgiver:</span>
            <span className="font-medium text-gray-900">
              {dispute.consumer?.full_name || "Ukjent"}
            </span>
            <ArrowRight className="h-3 w-3 text-gray-400" />
            <span className="text-gray-500">Apnet av:</span>
            <span className="font-medium text-gray-900">
              {dispute.opener?.full_name || "Ukjent"}
            </span>
          </div>

          {/* Reason */}
          <div className="text-sm">
            <span className="text-gray-500">Grunn: </span>
            <span className="font-medium text-gray-700">
              {REASON_LABELS[dispute.reason] || dispute.reason}
            </span>
          </div>

          {/* Description */}
          {dispute.description && (
            <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
              {dispute.description}
            </div>
          )}

          {/* Resolution info (for resolved disputes) */}
          {!isOpen && dispute.resolution && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm">
              <span className="font-medium text-green-800">
                {RESOLUTION_LABELS[dispute.resolution] || dispute.resolution}
              </span>
              {dispute.resolution_amount != null && (
                <span className="ml-2 text-green-700">
                  ({formatNOK(dispute.resolution_amount)})
                </span>
              )}
              {dispute.resolved_at && (
                <span className="ml-2 text-green-600">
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
                className="text-green-600 hover:bg-green-50"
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
                className="text-yellow-600 hover:bg-yellow-50"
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
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Bekreft handling
            </DialogTitle>
            <DialogDescription>
              {selectedAction && actionDescriptions[selectedAction]}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-lg bg-gray-50 p-3 text-sm">
              <p className="text-gray-500">Oppdrag</p>
              <p className="font-medium text-gray-900">
                {dispute.jobs?.title || "Ukjent"}
              </p>
              <p className="mt-2 text-gray-500">Escrow-belop</p>
              <p className="font-medium text-gray-900">
                {formatNOK(escrowAmount)}
              </p>
            </div>

            {selectedAction === "partially_refunded" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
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
                    "bg-green-600 hover:bg-green-700 text-white",
                  selectedAction === "refunded" &&
                    "bg-red-600 hover:bg-red-700 text-white",
                  selectedAction === "partially_refunded" &&
                    "bg-yellow-600 hover:bg-yellow-700 text-white"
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
