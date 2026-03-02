"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { registerBusiness } from "@/lib/actions/business";
import {
  Loader2,
  Building2,
  Wrench,
  MapPin,
  ClipboardCheck,
  Check,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const stepLabels = ["Bedrift", "Tjenester", "Område", "Bekreft"];
const stepIcons = [Building2, Wrench, MapPin, ClipboardCheck];

const availableCategories = [
  { id: "baderom", name: "Bad & Våtrom", icon: "/icons/categories/baderom.png" },
  { id: "kjokken", name: "Kjøkken", icon: "/icons/categories/kjokken.png" },
  { id: "gulvlegging", name: "Gulvlegging", icon: "/icons/categories/gulvlegging.png" },
  { id: "maling", name: "Maling", icon: "/icons/categories/maling.png" },
  { id: "rorlegger", name: "Rørlegger", icon: "/icons/categories/rorlegger.png" },
  { id: "elektriker", name: "Elektriker", icon: "/icons/categories/elektriker.png" },
  { id: "snekker", name: "Snekker", icon: "/icons/categories/snekker.png" },
  { id: "takarbeid", name: "Takarbeid", icon: "/icons/categories/takarbeid.png" },
  { id: "fasade", name: "Fasade", icon: "/icons/categories/fasade.png" },
  { id: "hagearbeid", name: "Hagearbeid", icon: "/icons/categories/hagearbeid.png" },
  { id: "varmesystemer", name: "Varmesystemer", icon: "/icons/categories/varmesystemer.png" },
  { id: "flytting", name: "Flytting & Transport", icon: "/icons/categories/flytting.png" },
  { id: "renhold", name: "Renhold", icon: "/icons/categories/renhold.png" },
  { id: "annet", name: "Annet", icon: "/icons/categories/annet.png" },
];

export default function RegistrerBedriftPage() {
  const [step, setStep] = useState(0);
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

  function canContinue() {
    switch (step) {
      case 0:
        return companyName.trim().length >= 2;
      case 1:
        return selectedCategories.length > 0;
      case 2:
        return city.trim().length > 0 && /^\d{4}$/.test(postalCode);
      default:
        return true;
    }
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Hjem
        </Link>
        <span className="mx-2">&gt;</span>
        <span className="text-foreground">Registrer bedrift</span>
      </nav>

      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        Registrer bedriften din
      </h1>
      <p className="mt-2 text-muted-foreground">
        Fyll ut informasjonen under for å komme i gang med å motta oppdrag.
      </p>

      {/* Step Indicator */}
      <div className="mt-8 mb-10">
        <div className="flex items-center">
          {stepLabels.map((label, index) => {
            const Icon = stepIcons[index];
            const isActive = index === step;
            const isCompleted = index < step;
            return (
              <div key={label} className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                          ? "bg-primary/10 text-primary"
                          : "border-2 border-sand-200 text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="size-4" />
                    ) : (
                      <Icon className="size-4" />
                    )}
                  </div>
                  <span
                    className={`hidden sm:block text-sm font-medium ${
                      isActive
                        ? "text-primary"
                        : isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {index < stepLabels.length - 1 && (
                  <div
                    className={`mx-3 h-px w-8 sm:mx-4 sm:w-12 ${
                      isCompleted ? "bg-primary/40" : "bg-sand-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md mb-6">
          {error}
        </div>
      )}

      {/* Step 0: Company Info */}
      {step === 0 && (
        <div className="space-y-5 rounded-xl border border-sand-200 bg-white p-6">
          <div>
            <Label htmlFor="company_name">Bedriftsnavn *</Label>
            <Input
              id="company_name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="F.eks. Johansen Rør & Varme AS"
            />
          </div>
          <div>
            <Label htmlFor="org_number">Organisasjonsnummer</Label>
            <Input
              id="org_number"
              value={orgNumber}
              onChange={(e) => setOrgNumber(e.target.value)}
              placeholder="9 siffer"
              maxLength={9}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Valgfritt, men anbefalt for å øke tilliten
            </p>
          </div>
          <div>
            <Label htmlFor="description">Kort beskrivelse</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fortell kort om bedriften og tjenestene dere tilbyr..."
              rows={3}
            />
          </div>
        </div>
      )}

      {/* Step 1: Categories */}
      {step === 1 && (
        <div className="rounded-xl border border-sand-200 bg-white p-6">
          <p className="text-sm text-muted-foreground mb-4">
            Velg kategoriene som beskriver tjenestene dine. Du kan velge flere.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {availableCategories.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`group flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-primary bg-teal-50"
                      : "border-sand-200 hover:border-primary/30"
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
          <p className="text-xs text-muted-foreground mt-3">
            {selectedCategories.length} kategori(er) valgt
          </p>
        </div>
      )}

      {/* Step 2: Location */}
      {step === 2 && (
        <div className="space-y-5 rounded-xl border border-sand-200 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="city">By / Sted *</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="F.eks. Oslo"
              />
            </div>
            <div>
              <Label htmlFor="postal_code">Postnummer *</Label>
              <Input
                id="postal_code"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="0000"
                maxLength={4}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="address">Adresse (valgfritt)</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Gateadresse"
            />
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-4 rounded-xl border border-sand-200 bg-white p-6">
          <h3 className="font-semibold text-foreground">Se over informasjonen</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-sand-200">
              <span className="text-muted-foreground">Bedriftsnavn</span>
              <span className="font-medium text-foreground">{companyName}</span>
            </div>
            {orgNumber && (
              <div className="flex justify-between py-2 border-b border-sand-200">
                <span className="text-muted-foreground">Org.nummer</span>
                <span className="font-medium text-foreground">{orgNumber}</span>
              </div>
            )}
            {description && (
              <div className="py-2 border-b border-sand-200">
                <span className="text-muted-foreground block mb-1">Beskrivelse</span>
                <span className="text-foreground">{description}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b border-sand-200">
              <span className="text-muted-foreground">Sted</span>
              <span className="font-medium text-foreground">
                {postalCode} {city}
              </span>
            </div>
            <div className="py-2">
              <span className="text-muted-foreground block mb-2">Tjenester</span>
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((id) => {
                  const cat = availableCategories.find((c) => c.id === id);
                  return (
                    <span
                      key={id}
                      className="rounded-full bg-teal-50 border border-primary/20 px-3 py-1 text-xs font-medium text-primary"
                    >
                      {cat?.name}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
        >
          <ArrowLeft className="size-4" />
          Tilbake
        </Button>

        {step < 3 ? (
          <Button
            onClick={() => {
              setError(null);
              setStep((s) => s + 1);
            }}
            disabled={!canContinue()}
          >
            Neste
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button variant="cta" size="lg" onClick={handleSubmit} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Registrer bedrift
          </Button>
        )}
      </div>
    </div>
  );
}
