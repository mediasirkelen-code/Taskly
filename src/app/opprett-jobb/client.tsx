"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Pencil,
  Loader2,
  CalendarDays,
  MapPin,
  Banknote,
  ImageIcon,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageUploadZone,
  type UploadedImage,
} from "@/components/jobs/image-upload-zone";
import { createJob } from "@/lib/actions/jobs";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
};

interface OpprettJobbClientProps {
  categories: Category[];
}

const TOTAL_STEPS = 6;

function getCategoryIcon(category: Category): string | null {
  // Map slug to local PNG if the DB icon isn't a valid path
  if (category.icon?.startsWith("/")) return category.icon;
  return `/icons/categories/${category.slug}.png`;
}

export function OpprettJobbClient({ categories }: OpprettJobbClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState(1);

  // Step 1: Category
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  // Step 2: Title + Description
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Step 3: Location
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");

  // Step 4: Budget + Deadline
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");

  // Step 5: Images
  const [images, setImages] = useState<UploadedImage[]>([]);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  // Validation per step
  function canProceed(): boolean {
    switch (step) {
      case 1:
        return selectedCategoryId !== null;
      case 2:
        return title.trim().length >= 5 && description.trim().length >= 20;
      case 3:
        return city.trim().length >= 1 && /^\d{4}$/.test(postalCode);
      case 4:
        return true; // optional
      case 5:
        return true; // optional
      default:
        return true;
    }
  }

  function handleNext() {
    if (step === 2 && !canProceed()) {
      if (title.trim().length < 5) {
        toast.error("Tittel må være minst 5 tegn.");
        return;
      }
      if (description.trim().length < 20) {
        toast.error("Beskrivelse må være minst 20 tegn.");
        return;
      }
      return;
    }
    if (step === 3 && !canProceed()) {
      if (city.trim().length < 1) {
        toast.error("By er påkrevd.");
        return;
      }
      if (!/^\d{4}$/.test(postalCode)) {
        toast.error("Postnummer må være 4 siffer.");
        return;
      }
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1);
  }

  function handleCategorySelect(id: string) {
    setSelectedCategoryId(id);
    // Auto-advance after a brief moment
    setTimeout(() => setStep(2), 150);
  }

  function handleSubmit() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("title", title.trim());
      formData.set("description", description.trim());
      formData.set("category_id", selectedCategoryId!);
      formData.set("city", city.trim());
      formData.set("postal_code", postalCode.trim());
      if (address.trim()) formData.set("address", address.trim());
      if (budgetMin) formData.set("budget_min", budgetMin);
      if (budgetMax) formData.set("budget_max", budgetMax);
      if (deadline) formData.set("deadline", deadline);

      for (const img of images) {
        formData.append("image_paths", img.storagePath);
      }

      const result = await createJob(formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success && result.jobId) {
        toast.success("Oppdraget er publisert!");
        router.push(`/finn-jobber/${result.jobId}`);
      }
    });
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
          {/* ── Step 1: Category ── */}
          {step === 1 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Hva slags jobb er det?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Velg kategorien som passer best.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {categories.map((category) => {
                  const isSelected = selectedCategoryId === category.id;
                  const iconSrc = getCategoryIcon(category);
                  return (
                    <button
                      key={category.id}
                      onClick={() => handleCategorySelect(category.id)}
                      className={`group flex flex-col items-center gap-3 rounded-xl border-2 p-4 text-center transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-teal-50 shadow-sm"
                          : "border-sand-200 bg-white hover:border-primary/30 hover:shadow-sm"
                      }`}
                    >
                      {iconSrc ? (
                        <Image
                          src={iconSrc}
                          alt={category.name}
                          width={64}
                          height={64}
                          className="h-16 w-16"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand-100">
                          <span className="text-2xl text-muted-foreground">
                            ?
                          </span>
                        </div>
                      )}
                      <span
                        className={`text-sm font-medium transition-colors ${
                          isSelected
                            ? "text-primary"
                            : "text-foreground group-hover:text-primary"
                        }`}
                      >
                        {category.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Step 2: Title + Description ── */}
          {step === 2 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Fortell kort om jobben
              </h1>
              <p className="mt-2 text-muted-foreground">
                En god tittel og beskrivelse gir deg bedre anbud.
              </p>

              <div className="mt-8 space-y-6">
                <div className="rounded-xl border border-sand-200 bg-white p-5 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      Tittel <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="title"
                      placeholder="F.eks. Maling av stue og gang"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      maxLength={100}
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground">
                      {title.length}/100
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">
                      Beskrivelse <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Hva trenger du hjelp med? Jo mer detaljer, desto bedre anbud får du."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      maxLength={2000}
                      className="min-h-36"
                    />
                    <p className="text-xs text-muted-foreground">
                      {description.length}/2000
                    </p>
                  </div>
                </div>
              </div>

              <StepNav
                onBack={handleBack}
                onNext={handleNext}
                nextDisabled={!canProceed()}
              />
            </div>
          )}

          {/* ── Step 3: Location ── */}
          {step === 3 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Hvor skal jobben utføres?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Så vi kan finne fagfolk i ditt område.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">
                      By <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="city"
                      placeholder="F.eks. Oslo"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal_code">
                      Postnummer <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="postal_code"
                      placeholder="F.eks. 0150"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      maxLength={4}
                      inputMode="numeric"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adresse (valgfritt)</Label>
                  <Input
                    id="address"
                    placeholder="F.eks. Storgata 1"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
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

          {/* ── Step 4: Budget + Deadline (optional) ── */}
          {step === 4 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Har du et budsjett eller en tidsfrist?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Helt valgfritt — du kan hoppe over dette.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budget_min">Budsjett fra (kr)</Label>
                    <Input
                      id="budget_min"
                      type="number"
                      placeholder="F.eks. 5000"
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(e.target.value)}
                      min={0}
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget_max">Budsjett til (kr)</Label>
                    <Input
                      id="budget_max"
                      type="number"
                      placeholder="F.eks. 15000"
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(e.target.value)}
                      min={0}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Ønsket frist</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
              </div>

              <StepNav onBack={handleBack} onNext={handleNext} skipLabel="Hopp over" />
            </div>
          )}

          {/* ── Step 5: Images (optional) ── */}
          {step === 5 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Har du bilder av jobben?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Bilder hjelper håndverkere å forstå oppdraget bedre. Valgfritt.
              </p>

              <div className="mt-8 rounded-xl border border-sand-200 bg-white p-5">
                <ImageUploadZone
                  images={images}
                  onImagesChange={setImages}
                  maxImages={5}
                />
              </div>

              <StepNav onBack={handleBack} onNext={handleNext} skipLabel="Hopp over" />
            </div>
          )}

          {/* ── Step 6: Review ── */}
          {step === 6 && (
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Ser alt riktig ut?
              </h1>
              <p className="mt-2 text-muted-foreground">
                Gå gjennom detaljene før du publiserer.
              </p>

              <div className="mt-8 space-y-4">
                {/* Category */}
                <ReviewSection title="Kategori" onEdit={() => setStep(1)}>
                  <div className="flex items-center gap-3">
                    {selectedCategory && (
                      <Image
                        src={getCategoryIcon(selectedCategory)!}
                        alt={selectedCategory.name}
                        width={40}
                        height={40}
                        className="h-10 w-10"
                      />
                    )}
                    <span className="font-medium text-foreground">
                      {selectedCategory?.name}
                    </span>
                  </div>
                </ReviewSection>

                {/* Job details */}
                <ReviewSection title="Jobbdetaljer" onEdit={() => setStep(2)}>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">
                        Tittel
                      </p>
                      <p className="font-medium text-foreground">{title}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">
                        Beskrivelse
                      </p>
                      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>
                </ReviewSection>

                {/* Location */}
                <ReviewSection title="Sted" onEdit={() => setStep(3)}>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <MapPin className="size-4 text-muted-foreground shrink-0" />
                    {city} {postalCode}
                    {address && `, ${address}`}
                  </div>
                </ReviewSection>

                {/* Budget + deadline */}
                {(budgetMin || budgetMax || deadline) && (
                  <ReviewSection title="Budsjett og frist" onEdit={() => setStep(4)}>
                    <div className="space-y-2 text-sm text-foreground">
                      {(budgetMin || budgetMax) && (
                        <div className="flex items-center gap-2">
                          <Banknote className="size-4 text-muted-foreground shrink-0" />
                          {budgetMin && budgetMax
                            ? `${Number(budgetMin).toLocaleString("nb-NO")} – ${Number(budgetMax).toLocaleString("nb-NO")} kr`
                            : budgetMin
                              ? `Fra ${Number(budgetMin).toLocaleString("nb-NO")} kr`
                              : `Opp til ${Number(budgetMax).toLocaleString("nb-NO")} kr`}
                        </div>
                      )}
                      {deadline && (
                        <div className="flex items-center gap-2">
                          <CalendarDays className="size-4 text-muted-foreground shrink-0" />
                          {new Date(deadline).toLocaleDateString("nb-NO", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </div>
                      )}
                    </div>
                  </ReviewSection>
                )}

                {/* Images */}
                {images.length > 0 && (
                  <ReviewSection title={`Bilder (${images.length})`} onEdit={() => setStep(5)}>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {images.map((img, index) => (
                        <div
                          key={img.storagePath}
                          className="relative aspect-square overflow-hidden rounded-lg border border-sand-200"
                        >
                          <Image
                            src={img.previewUrl}
                            alt={`Bilde ${index + 1}`}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 25vw, 20vw"
                          />
                        </div>
                      ))}
                    </div>
                  </ReviewSection>
                )}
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
                    disabled={isPending}
                    className="flex-1"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Publiserer...
                      </>
                    ) : (
                      "Publiser jobb"
                    )}
                  </Button>
                </div>
                <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                  <CheckCircle className="size-3.5 text-primary" />
                  Gratis og uforpliktende — du velger selv hvem du jobber med.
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
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  skipLabel?: string;
}) {
  return (
    <div className="mt-8 flex items-center justify-between">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <ChevronLeft className="size-4" />
        Tilbake
      </button>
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
