import Link from "next/link";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatNOK } from "@/lib/utils";
import type { PricingTier, PricingFeature, BillingInterval } from "@/data/pricing";

export function PricingCard({
  tier,
  features,
  interval,
}: {
  tier: PricingTier;
  features: PricingFeature[];
  interval: BillingInterval;
}) {
  const price = interval === "yearly" ? tier.yearlyPrice : tier.monthlyPrice;

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border bg-white p-8",
        tier.highlighted
          ? "border-primary shadow-lg ring-1 ring-primary/20 scale-[1.02]"
          : "border-muted"
      )}
    >
      {tier.badge && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-3 py-1">
          {tier.badge}
        </Badge>
      )}

      <div className="mb-6">
        <h3 className="font-heading text-xl font-bold text-foreground">
          {tier.name}
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
      </div>

      <div className="mb-8">
        <div className="flex items-baseline gap-1">
          <span className="font-heading text-4xl font-extrabold text-foreground tabular-nums">
            {price === 0 ? "Gratis" : formatNOK(price)}
          </span>
          {price > 0 && (
            <span className="text-sm text-muted-foreground">/mnd</span>
          )}
        </div>
        {interval === "yearly" && price > 0 && (
          <p className="mt-1 text-xs text-muted-foreground">
            Fakturert årlig ({formatNOK(price * 12)}/år)
          </p>
        )}
      </div>

      <Button
        variant={tier.ctaVariant}
        size="lg"
        className="w-full mb-8"
        asChild
      >
        <Link href={tier.ctaHref}>{tier.cta}</Link>
      </Button>

      <ul className="space-y-3 flex-1">
        {features.map((feature) => {
          const value = feature.tiers[tier.id];
          const isIncluded = value !== false;
          return (
            <li key={feature.name} className="flex items-start gap-3 text-sm">
              {isIncluded ? (
                <Check className="size-4 shrink-0 text-primary mt-0.5" />
              ) : (
                <X className="size-4 shrink-0 text-muted-foreground/40 mt-0.5" />
              )}
              <span
                className={cn(
                  isIncluded
                    ? "text-foreground"
                    : "text-muted-foreground/40"
                )}
              >
                <span className="font-medium">{feature.name}</span>
                {typeof value === "string" && (
                  <span className="text-muted-foreground"> — {value}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
