import Link from "next/link";
import { Check, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const isDark = tier.id === "premium";
  const isHighlighted = !!tier.highlighted;

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-[14px] overflow-hidden transition-all duration-300",
        isDark && "bg-navy-950",
        isHighlighted &&
          "bg-white border-2 border-coral-600 shadow-xl shadow-coral-600/10 md:scale-[1.04] z-10",
        !isDark &&
          !isHighlighted &&
          "bg-white border border-navy-100 hover:border-navy-200 hover:shadow-lg"
      )}
    >
      {/* Gradient top accent bar */}
      {(isHighlighted || isDark) && (
        <div
          className={cn(
            "h-1",
            isHighlighted
              ? "bg-gradient-to-r from-navy-600 via-coral-500 to-coral-600"
              : "bg-gradient-to-r from-coral-600 to-coral-500"
          )}
        />
      )}

      {/* Popular badge */}
      {tier.badge && (
        <div className="flex justify-center pt-5">
          <span className="inline-flex items-center gap-1.5 bg-coral-600 text-white text-xs font-semibold px-3.5 py-1 rounded-full shadow-sm shadow-coral-600/25">
            <Sparkles className="size-3" />
            {tier.badge}
          </span>
        </div>
      )}

      <div className={cn("p-8 flex flex-col flex-1", tier.badge && "pt-4")}>
        {/* Plan name & description */}
        <div className="mb-6">
          <h3
            className={cn(
              "font-heading text-xl font-bold",
              isDark ? "text-white" : "text-ink"
            )}
          >
            {tier.name}
          </h3>
          <p
            className={cn(
              "mt-2 text-sm leading-relaxed",
              isDark ? "text-navy-300" : "text-dim"
            )}
          >
            {tier.description}
          </p>
        </div>

        {/* Price block */}
        <div className="mb-8">
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                "font-heading text-5xl font-extrabold tabular-nums tracking-tight",
                isDark ? "text-white" : "text-ink"
              )}
            >
              {price === 0 ? "Gratis" : formatNOK(price)}
            </span>
            {price > 0 && (
              <span
                className={cn(
                  "text-sm font-medium",
                  isDark ? "text-navy-400" : "text-dim"
                )}
              >
                /mnd
              </span>
            )}
          </div>
          {interval === "yearly" && price > 0 && (
            <p
              className={cn(
                "mt-1.5 text-xs",
                isDark ? "text-navy-400" : "text-dim"
              )}
            >
              Fakturert årlig ({formatNOK(price * 12)}/år)
            </p>
          )}
        </div>

        {/* CTA Button */}
        {isDark ? (
          <Button
            size="lg"
            className="w-full mb-8 bg-white text-navy-950 hover:bg-navy-50"
            asChild
          >
            <Link href={tier.ctaHref}>{tier.cta}</Link>
          </Button>
        ) : (
          <Button
            variant={tier.ctaVariant}
            size="lg"
            className="w-full mb-8"
            asChild
          >
            <Link href={tier.ctaHref}>{tier.cta}</Link>
          </Button>
        )}

        {/* Divider */}
        <div
          className={cn("h-px mb-6", isDark ? "bg-navy-800" : "bg-navy-100")}
        />

        {/* Feature list */}
        <ul className="space-y-3.5 flex-1">
          {features.map((feature) => {
            const value = feature.tiers[tier.id];
            const isIncluded = value !== false;
            return (
              <li
                key={feature.name}
                className="flex items-start gap-3 text-sm"
              >
                {isIncluded ? (
                  <Check
                    className={cn(
                      "size-4 shrink-0 mt-0.5",
                      isDark ? "text-coral-500" : "text-navy-600"
                    )}
                  />
                ) : (
                  <X
                    className={cn(
                      "size-4 shrink-0 mt-0.5",
                      isDark ? "text-navy-700" : "text-dim/30"
                    )}
                  />
                )}
                <span>
                  <span
                    className={cn(
                      "font-medium",
                      isDark
                        ? isIncluded
                          ? "text-navy-200"
                          : "text-navy-700"
                        : isIncluded
                          ? "text-ink"
                          : "text-dim/30"
                    )}
                  >
                    {feature.name}
                  </span>
                  {typeof value === "string" && (
                    <span
                      className={cn(isDark ? "text-navy-400" : "text-dim")}
                    >
                      {" "}
                      — {value}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
