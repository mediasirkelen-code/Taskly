"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { registerBusiness } from "@/lib/actions/business";
import { allCategories } from "@/data/categories";
import {
  Loader2,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  MapPin,
  Building2,
  CheckCircle,
} from "lucide-react";

const TOTAL_STEPS = 6;

const availableCategories = allCategories.map((c) => ({
  id: c.slug,
  name: c.name,
  icon: c.icon,
}));

export default function RegistrerBedriftPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [companyName, setCompanyName] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function canProceed(): boolean {
    switch (step) {
      case 1:
        return companyName.trim().length >= 2;
      case 2:
        return true; // optional
      case 3:
        return true; // optional, but nice to have
      case 4:
        return selectedCategories.length > 0;
      case 5:
        return city.trim().length > 0 && /^\d{4}$/.test(postalCode);
      default:
        return true;
    }
  }

  function handleNext() {
    if (step === 4 && selectedCategories.length === 0) {
      return; // enforce at least 1 category
    }
    if (step === 5 && !canProceed()) {
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1);
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set("company_name", companyName);
    formData.set("org_number", orgNumber);
    formData.set("description", description);
    formData.set("city", city);
    formData.set("postal_code", postalCode);
    formData.set("address", address);
    formData.set("category_ids", JSON.stringify(selectedCategories));

    const result = await registerBusiness(formData);
    if (result?.error) {
      setError(result.error);
    }
    setLoading(false);
  }

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-[80vh] flex flex-col">
      {/* Progress bar */}
      <div className="bg-sand-100">
        <div className="mx-auto max-w-2xl px-4 pt-8 sm:px-6">
          <div className="h-1 w-full rounded-full bg-sand-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Steg {step} av {TOTAL_STEPS}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-sand-100">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {/* ── Step 1: Company name ── */}
          {step === 1 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Hva heter bedriften din?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Navnet som kundene vil se.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="company_name">
                    Bedriftsnavn <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="company_name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="F.eks. Johansen Rør & Varme AS"
                    autoFocus
                  />
                </div>
              </div>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                nextDisabled={!canProceed()}
                isFirst
              />
            </div>
          )}

          {/* ── Step 2: Org number (optional) ── */}
          {step === 2 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Har du et organisasjonsnummer?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Valgfritt, men anbefalt for å øke tilliten hos kundene.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="org_number">Organisasjonsnummer</Label>
                  <Input
                    id="org_number"
                    value={orgNumber}
                    onChange={(e) => setOrgNumber(e.target.value)}
                    placeholder="9 siffer"
                    maxLength={9}
                    inputMode="numeric"
                    autoFocus
                  />
                </div>
              </div>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                skipLabel="Hopp over"
              />
            </div>
          )}

          {/* ── Step 3: Description (optional) ── */}
          {step === 3 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Fortell kort om bedriften
              </h1>
              <p className="mt-2 text-muted-foreground">
                Hva slags tjenester tilbyr dere? Dette vises på profilen din.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5">
                <div className="space-y-2">
                  <Label htmlFor="description">Kort beskrivelse</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="F.eks. Vi er et familiedrevet rørleggerfirma med 15 års erfaring i Oslo-området..."
                    className="min-h-32"
                    autoFocus
                  />
                </div>
              </div>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                skipLabel="Hopp over"
              />
            </div>
          )}

          {/* ── Step 4: Categories ── */}
          {step === 4 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Hvilke tjenester tilbyr dere?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Velg alle som passer. Du kan endre dette senere.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {availableCategories.map((cat) => {
                  const isSelected = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`group flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-teal-50"
                          : "border-sand-200 bg-white hover:border-primary/30"
                      }`}
                    >
                      <Image
                        src={cat.icon}
                        alt={cat.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0"
                      />
                      <span
                        className={`text-sm font-medium ${
                          isSelected ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {cat.name}
                      </span>
                      {isSelected && (
                        <Check className="ml-auto size-4 text-primary shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                {selectedCategories.length} kategori(er) valgt
              </p>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                nextDisabled={!canProceed()}
              />
            </div>
          )}

          {/* ── Step 5: Location ── */}
          {step === 5 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Hvor holder dere til?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Så vi kan koble dere med oppdrag i nærheten.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">
                      By / Sted <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="F.eks. Oslo"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal_code">
                      Postnummer <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="postal_code"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="0000"
                      maxLength={4}
                      inputMode="numeric"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adresse (valgfritt)</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="F.eks. Storgata 1"
                  />
                </div>
              </div>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                nextDisabled={!canProceed()}
              />
            </div>
          )}

          {/* ── Step 6: Review ── */}
          {step === 6 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Ser alt riktig ut?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Gå gjennom informasjonen før du registrerer.
              </p>

              <div className="mt-8 space-y-4">
                <ReviewSection title="Bedrift" onEdit={() => setStep(1)}>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-muted-foreground shrink-0" />
                      <span className="font-medium text-foreground">
                        {companyName}
                      </span>
                    </div>
                    {orgNumber && (
                      <p className="text-muted-foreground pl-6">
                        Org.nr: {orgNumber}
                      </p>
                    )}
                    {description && (
                      <p className="text-muted-foreground pl-6">
                        {description}
                      </p>
                    )}
                  </div>
                </ReviewSection>

                <ReviewSection title="Tjenester" onEdit={() => setStep(4)}>
                  <div className="flex flex-wrap gap-2">
                    {selectedCategories.map((id) => {
                      const cat = availableCategories.find((c) => c.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-primary/20 px-3 py-1 text-xs font-medium text-primary"
                        >
                          <Image
                            src={cat?.icon ?? ""}
                            alt={cat?.name ?? ""}
                            width={16}
                            height={16}
                            className="h-4 w-4"
                          />
                          {cat?.name}
                        </span>
                      );
                    })}
                  </div>
                </ReviewSection>

                <ReviewSection title="Sted" onEdit={() => setStep(5)}>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <MapPin className="size-4 text-muted-foreground shrink-0" />
                    {city} {postalCode}
                    {address && `, ${address}`}
                  </div>
                </ReviewSection>
              </div>

              {/* Submit */}
              <div className="mt-8 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="lg" onClick={handleBack}>
                    <ChevronLeft className="size-4" />
                    Tilbake
                  </Button>
                  <Button
                    variant="cta"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Registrerer...
                      </>
                    ) : (
                      "Registrer bedrift"
                    )}
                  </Button>
                </div>
                <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                  <CheckCircle className="size-3.5 text-primary" />
                  Gratis å registrere — du betaler kun for leads du velger.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function StepNav({
  onBack,
  onNext,
  nextDisabled = false,
  skipLabel,
  isFirst = false,
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  skipLabel?: string;
  isFirst?: boolean;
}) {
  return (
    <div className="mt-8 flex items-center justify-between">
      {isFirst ? (
        <Link
          href="/"
          className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
          Avbryt
        </Link>
      ) : (
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          Tilbake
        </button>
      )}
      <div className="flex items-center gap-3">
        {skipLabel && (
          <button
            onClick={onNext}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            {skipLabel}
          </button>
        )}
        <Button
          variant="cta"
          size="lg"
          onClick={onNext}
          disabled={nextDisabled}
        >
          Neste
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-sand-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between bg-sand-50 px-5 py-3 border-b border-sand-200">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <button
          onClick={onEdit}
          className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
        >
          <Pencil className="size-3" />
          Endre
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
