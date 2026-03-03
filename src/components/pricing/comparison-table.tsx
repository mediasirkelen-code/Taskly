import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { features, tiers } from "@/data/pricing";

function CellValue({ value }: { value: string | boolean }) {
  if (value === true) {
    return <Check className="size-5 text-primary mx-auto" />;
  }
  if (value === false) {
    return <X className="size-5 text-muted-foreground/30 mx-auto" />;
  }
  return (
    <span className="text-sm text-foreground">{value}</span>
  );
}

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-muted">
            <th className="py-4 pr-4 text-sm font-medium text-muted-foreground w-[240px]">
              Funksjoner
            </th>
            {tiers.map((tier) => (
              <th
                key={tier.id}
                className={cn(
                  "py-4 px-4 text-center text-sm font-semibold",
                  tier.highlighted ? "text-primary" : "text-foreground"
                )}
              >
                {tier.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((feature, i) => (
            <tr
              key={feature.name}
              className={cn(
                "border-b border-muted/50",
                i % 2 === 0 ? "bg-white" : "bg-secondary/30"
              )}
            >
              <td className="py-3.5 pr-4 text-sm text-foreground font-medium flex items-center gap-2">
                <feature.icon className="size-4 text-muted-foreground shrink-0" />
                {feature.name}
              </td>
              {tiers.map((tier) => (
                <td
                  key={tier.id}
                  className={cn(
                    "py-3.5 px-4 text-center",
                    tier.highlighted && "bg-primary/[0.03]"
                  )}
                >
                  <CellValue value={feature.tiers[tier.id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
