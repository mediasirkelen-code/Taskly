"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { submitWizardBid } from "@/lib/actions/bids";
import { toast } from "sonner";
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Banknote,
} from "lucide-react";
import { cn, formatNOK } from "@/lib/utils";
import { CategoryIcon } from "@/components/ui/category-icon";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface BidWizardDialogProps {
  job: {
    id: string;
    title: string;
    budget_min: number | null;
    budget_max: number | null;
    is_multi_part: boolean;
  };
  matchingParts: Array<{
    id: string;
    category_id: string;
    categoryName: string;
    categorySlug: string;
    description: string;
    budget_min: number | null;
    budget_max: number | null;
  }>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface BidEntry {
  jobPartId?: string;
  categoryName: string;
  categorySlug: string;
  amount: string;
  description: string;
  estimatedDays: string;
  budgetMin: number | null;
  budgetMax: number | null;
}

// ---------------------------------------------------------------------------
// BidFormFields  (private sub-component)
// ---------------------------------------------------------------------------

function BidFormFields({
  bid,
  onChange,
  prefix,
}: {
  bid: BidEntry;
  onChange: (field: keyof BidEntry, value: string) => void;
  prefix: string;
}) {
  const budgetHint =
    bid.budgetMin != null || bid.budgetMax != null
      ? [
          bid.budgetMin != null ? formatNOK(bid.budgetMin) : null,
          bid.budgetMax != null ? formatNOK(bid.budgetMax) : null,
        ]
          .filter(Boolean)
          .join(" - ")
      : null;

  return (
    <div className="space-y-4">
      {/* Amount */}
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-amount`}>
          Beløp (kr) <span className="text-coral-600">*</span>
        </Label>
        {budgetHint && (
          <p className="flex items-center gap-1.5 text-xs text-muted-navy">
            <Banknote className="size-3.5" />
            Budsjett: {budgetHint}
          </p>
        )}
        <Input
          id={`${prefix}-amount`}
          type="number"
          min={1}
          required
          placeholder="F.eks. 15000"
          value={bid.amount}
          onChange={(e) => onChange("amount", e.target.value)}
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-desc`}>
          Beskrivelse <span className="text-coral-600">*</span>
        </Label>
        <Textarea
          id={`${prefix}-desc`}
          required
          minLength={10}
          maxLength={1000}
          rows={3}
          placeholder="Beskriv hva du kan tilby, din erfaring, og estimert tidsramme..."
          value={bid.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
        <p className="text-right text-xs text-muted-navy">
          {bid.description.length}/1000
        </p>
      </div>

      {/* Estimated days */}
      <div className="space-y-2">
        <Label htmlFor={`${prefix}-days`}>Estimerte dager</Label>
        <Input
          id={`${prefix}-days`}
          type="number"
          min={1}
          placeholder="F.eks. 5"
          value={bid.estimatedDays}
          onChange={(e) => onChange("estimatedDays", e.target.value)}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function StepDots({
  totalSteps,
  currentStep,
}: {
  totalSteps: number;
  currentStep: number;
}) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;
        return (
          <span
            key={step}
            className={cn(
              "size-2.5 rounded-full transition-colors",
              isActive && "bg-coral-600",
              isCompleted && "bg-navy-600",
              !isActive && !isCompleted && "bg-navy-100"
            )}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function BidWizardDialog({
  job,
  matchingParts,
  open,
  onOpenChange,
}: BidWizardDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Determine flow
  const isMultiPart = job.is_multi_part && matchingParts.length > 0;
  const needsSelect = isMultiPart && matchingParts.length >= 2;
  const totalSteps = needsSelect ? 3 : 2;

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Selected part IDs (for multi-part with 2+ parts)
  const [selectedPartIds, setSelectedPartIds] = useState<Set<string>>(
    () => new Set(matchingParts.map((p) => p.id))
  );

  // Bid entries keyed by part id (or "single" for non-multi-part)
  const [bidMap, setBidMap] = useState<Record<string, BidEntry>>(() => {
    const map: Record<string, BidEntry> = {};
    if (isMultiPart) {
      for (const part of matchingParts) {
        map[part.id] = {
          jobPartId: part.id,
          categoryName: part.categoryName,
          categorySlug: part.categorySlug,
          amount: "",
          description: "",
          estimatedDays: "",
          budgetMin: part.budget_min,
          budgetMax: part.budget_max,
        };
      }
    } else {
      map["single"] = {
        categoryName: "",
        categorySlug: "",
        amount: "",
        description: "",
        estimatedDays: "",
        budgetMin: job.budget_min,
        budgetMax: job.budget_max,
      };
    }
    return map;
  });

  // For multi-part accordion
  const [expandedPartId, setExpandedPartId] = useState<string | null>(
    matchingParts[0]?.id ?? null
  );

  // Active bids (respecting selection)
  const activeBids = useMemo(() => {
    if (!isMultiPart) return [bidMap["single"]];
    return matchingParts
      .filter((p) => selectedPartIds.has(p.id))
      .map((p) => bidMap[p.id]);
  }, [isMultiPart, matchingParts, selectedPartIds, bidMap]);

  // Which step is the "bid" step and "confirm" step?
  const bidStep = needsSelect ? 2 : 1;
  const confirmStep = needsSelect ? 3 : 2;

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------

  function updateBid(key: string, field: keyof BidEntry, value: string) {
    setBidMap((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  }

  function togglePartSelection(partId: string) {
    setSelectedPartIds((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) {
        next.delete(partId);
      } else {
        next.add(partId);
      }
      return next;
    });
  }

  function isBidValid(bid: BidEntry): boolean {
    const amount = Number(bid.amount);
    return amount >= 1 && bid.description.length >= 10;
  }

  function canProceed(): boolean {
    if (step === 1 && needsSelect) {
      // Select step: at least 1 part selected
      return selectedPartIds.size > 0;
    }
    if (step === bidStep) {
      // All active bids must be valid
      return activeBids.every(isBidValid);
    }
    return true;
  }

  function handleBack() {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  }

  function handleNext() {
    setError(null);
    setStep((s) => Math.min(totalSteps, s + 1));
  }

  function handleClose(value: boolean) {
    if (!value) {
      // Reset on close
      setStep(1);
      setError(null);
    }
    onOpenChange(value);
  }

  function handleSubmit() {
    setError(null);

    const bidsPayload = activeBids.map((b) => ({
      jobPartId: b.jobPartId,
      amount: Number(b.amount),
      description: b.description,
      estimatedDays: b.estimatedDays ? Number(b.estimatedDays) : undefined,
    }));

    startTransition(async () => {
      const result = await submitWizardBid({
        jobId: job.id,
        bids: bidsPayload,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      toast.success(
        activeBids.length > 1
          ? `${activeBids.length} anbud sendt!`
          : "Anbud sendt!"
      );
      handleClose(false);
      if (result.conversationId) {
        router.push(`/meldinger/${result.conversationId}`);
      }
    });
  }

  // -----------------------------------------------------------------------
  // Render: Select step (multi-part 2+)
  // -----------------------------------------------------------------------

  function renderSelectStep() {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-navy">
          Denne jobben har flere deler. Velg hvilke deler du vil gi anbud på:
        </p>
        {matchingParts.map((part) => {
          const isChecked = selectedPartIds.has(part.id);
          return (
            <label
              key={part.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 transition-all",
                isChecked
                  ? "border-coral-600 bg-coral-50/50"
                  : "border-edge bg-white hover:border-navy-200"
              )}
            >
              <Checkbox
                checked={isChecked}
                onCheckedChange={() => togglePartSelection(part.id)}
                className="mt-0.5"
              />
              <div className="flex flex-1 items-start gap-3">
                <CategoryIcon
                  slug={part.categorySlug}
                  name={part.categoryName}
                  size={32}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-950">
                    {part.categoryName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-navy line-clamp-2">
                    {part.description}
                  </p>
                  {(part.budget_min != null || part.budget_max != null) && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-navy">
                      <Banknote className="size-3" />
                      {[
                        part.budget_min != null
                          ? formatNOK(part.budget_min)
                          : null,
                        part.budget_max != null
                          ? formatNOK(part.budget_max)
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>
                  )}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render: Bid step
  // -----------------------------------------------------------------------

  function renderBidStep() {
    // Single job (non-multi-part) — flat form
    if (!isMultiPart) {
      return (
        <BidFormFields
          bid={bidMap["single"]}
          onChange={(field, value) => updateBid("single", field, value)}
          prefix="single"
        />
      );
    }

    // Multi-part with 1 matching part — flat form with category shown
    const selectedParts = matchingParts.filter((p) =>
      selectedPartIds.has(p.id)
    );

    if (selectedParts.length === 1) {
      const part = selectedParts[0];
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <CategoryIcon
              slug={part.categorySlug}
              name={part.categoryName}
              size={32}
              className="shrink-0"
            />
            <p className="text-sm font-semibold text-navy-950">
              {part.categoryName}
            </p>
          </div>
          <BidFormFields
            bid={bidMap[part.id]}
            onChange={(field, value) => updateBid(part.id, field, value)}
            prefix={`part-${part.id}`}
          />
        </div>
      );
    }

    // Multi-part with 2+ selected parts — accordion
    return (
      <div className="space-y-3">
        {selectedParts.map((part) => {
          const bid = bidMap[part.id];
          const isExpanded = expandedPartId === part.id;
          const filled = isBidValid(bid);

          return (
            <div
              key={part.id}
              className={cn(
                "overflow-hidden rounded-[14px] border bg-white transition-all",
                isExpanded ? "border-navy-600/30 shadow-sm" : "border-edge"
              )}
            >
              {/* Accordion header */}
              <button
                type="button"
                onClick={() =>
                  setExpandedPartId(isExpanded ? null : part.id)
                }
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors hover:bg-page/50"
              >
                <div className="flex items-center gap-3">
                  <CategoryIcon
                    slug={part.categorySlug}
                    name={part.categoryName}
                    size={32}
                    className="shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">
                      {part.categoryName}
                    </p>
                    {!isExpanded && filled && (
                      <p className="mt-0.5 text-xs text-muted-navy">
                        {formatNOK(Number(bid.amount))}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {filled && !isExpanded && (
                    <Check className="size-4 text-navy-600" />
                  )}
                  <ChevronDown
                    className={cn(
                      "size-4 text-muted-navy transition-transform duration-200",
                      isExpanded && "rotate-180"
                    )}
                  />
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="animate-in fade-in slide-in-from-top-2 border-t border-edge px-4 py-4 duration-200">
                  <BidFormFields
                    bid={bid}
                    onChange={(field, value) =>
                      updateBid(part.id, field, value)
                    }
                    prefix={`part-${part.id}`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render: Confirm step
  // -----------------------------------------------------------------------

  function renderConfirmStep() {
    const total = activeBids.reduce((s, b) => s + Number(b.amount), 0);

    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-navy">
          Se over og bekreft anbudene dine:
        </p>

        {activeBids.map((bid, i) => (
          <div
            key={bid.jobPartId ?? "single"}
            className="rounded-[14px] border border-edge bg-white p-4 space-y-1"
          >
            {bid.categoryName && (
              <p className="text-sm font-semibold text-navy-950">
                {bid.categoryName}
              </p>
            )}
            <p className="text-lg font-bold text-navy-950">
              {formatNOK(Number(bid.amount))}
            </p>
            {bid.estimatedDays && (
              <p className="text-xs text-muted-navy">
                Estimert: {bid.estimatedDays}{" "}
                {Number(bid.estimatedDays) === 1 ? "dag" : "dager"}
              </p>
            )}
            <p className="text-sm text-navy-950/80 line-clamp-3">
              {bid.description}
            </p>
          </div>
        ))}

        {/* Total bar for multi-part */}
        {activeBids.length > 1 && (
          <div className="flex items-center justify-between rounded-[14px] bg-navy-50 px-4 py-3">
            <span className="text-sm font-medium text-navy-950">Totalt</span>
            <span className="text-lg font-bold text-navy-950">
              {formatNOK(total)}
            </span>
          </div>
        )}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Step title
  // -----------------------------------------------------------------------

  function stepTitle(): string {
    if (step === 1 && needsSelect) return "Velg deler";
    if (step === bidStep) return "Gi anbud";
    return "Bekreft anbud";
  }

  // -----------------------------------------------------------------------
  // Main render
  // -----------------------------------------------------------------------

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{stepTitle()}</DialogTitle>
          <DialogDescription className="line-clamp-1">
            {job.title}
          </DialogDescription>
        </DialogHeader>

        {/* Step dots */}
        <StepDots totalSteps={totalSteps} currentStep={step} />

        {/* Step content */}
        <div className="py-2">
          {step === 1 && needsSelect && renderSelectStep()}
          {step === bidStep && renderBidStep()}
          {step === confirmStep && renderConfirmStep()}
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-[10px] bg-coral-50 px-4 py-3 text-sm text-coral-700">
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2">
          <div>
            {step === 1 ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleClose(false)}
                disabled={isPending}
              >
                Avbryt
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={handleBack}
                disabled={isPending}
              >
                <ChevronLeft className="size-4" />
                Tilbake
              </Button>
            )}
          </div>

          <div>
            {step < totalSteps ? (
              <Button
                type="button"
                variant="cta"
                onClick={handleNext}
                disabled={!canProceed()}
              >
                Neste
                <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="cta"
                onClick={handleSubmit}
                disabled={isPending || !canProceed()}
              >
                {isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Send anbud
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
