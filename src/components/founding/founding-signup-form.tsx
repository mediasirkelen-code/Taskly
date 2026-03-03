"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { submitFoundingMember } from "@/lib/actions/founding-members";
import { categoryGroups } from "@/data/categories";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const topCategories = categoryGroups.flatMap((g) =>
  g.items.slice(0, 2)
).slice(0, 12);

const referralOptions = [
  "Google-søk",
  "Sosiale medier",
  "Anbefaling fra kollega",
  "Annonse",
  "Annet",
];

export function FoundingSignupForm() {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("trade_categories", JSON.stringify(selectedCategories));

    startTransition(async () => {
      const result = await submitFoundingMember(formData);
      if (result.error) {
        setError(result.error);
        toast.error(result.error);
      } else {
        setSubmitted(true);
        toast.success("Søknaden din er mottatt!");
      }
    });
  }

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle2 className="size-16 text-primary mx-auto mb-6" />
        <h3 className="font-heading text-2xl font-bold text-foreground mb-3">
          Takk for søknaden!
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Vi har mottatt søknaden din og tar kontakt innen 2 virkedager.
          Sjekk e-posten din for bekreftelse.
        </p>
      </div>
    );
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">Fullt navn *</Label>
          <Input
            id="full_name"
            name="full_name"
            placeholder="Ola Nordmann"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-post *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="ola@firma.no"
            required
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company_name">Bedriftsnavn</Label>
          <Input
            id="company_name"
            name="company_name"
            placeholder="Firma AS"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefon</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            placeholder="912 34 567"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="city">By / Sted</Label>
        <Input id="city" name="city" placeholder="Oslo" />
      </div>

      <div className="space-y-3">
        <Label>Hvilke tjenester tilbyr du?</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {topCategories.map((cat) => (
            <label
              key={cat.slug}
              className="flex items-center gap-2 rounded-lg border border-muted px-3 py-2.5 text-sm cursor-pointer hover:bg-secondary transition-colors has-[button[data-state=checked]]:border-primary has-[button[data-state=checked]]:bg-primary/5"
            >
              <Checkbox
                checked={selectedCategories.includes(cat.slug)}
                onCheckedChange={() => toggleCategory(cat.slug)}
              />
              {cat.name}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="referral_source">Hvordan hørte du om Taskly?</Label>
        <select
          id="referral_source"
          name="referral_source"
          className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option value="">Velg...</option>
          {referralOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button
        type="submit"
        variant="cta"
        size="lg"
        className="w-full"
        disabled={isPending}
      >
        {isPending ? "Sender søknad..." : "Send søknad"}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Ved å sende inn samtykker du til våre{" "}
        <a href="/vilkar" className="underline hover:text-foreground">
          vilkår
        </a>{" "}
        og{" "}
        <a href="/personvern" className="underline hover:text-foreground">
          personvernregler
        </a>
        .
      </p>
    </form>
  );
}
