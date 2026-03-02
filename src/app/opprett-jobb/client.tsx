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

const stepLabels = ["Velg kategori", "Beskriv jobben", "Se over"];

const tips = [
  "Vær tydelig med hva du trenger hjelp til.",
  "Ta gjerne med omtrentlig budsjett og tidsplan.",
  "Legg ved bilder som viser oppdraget.",
];

export function OpprettJobbClient({ categories }: OpprettJobbClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Step state
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Category
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  // Step 2: Details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");
  const [images, setImages] = useState<UploadedImage[]>([]);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  // Validation
  const canProceedStep1 = selectedCategoryId !== null;
  const canProceedStep2 =
    title.trim().length >= 5 &&
    description.trim().length >= 20 &&
    city.trim().length >= 1 &&
    /^\d{4}$/.test(postalCode);

  function handleNext() {
    if (step === 1 && canProceedStep1) {
      setStep(2);
    } else if (step === 2) {
      if (!canProceedStep2) {
        if (title.trim().length < 5) {
          toast.error("Tittel må være minst 5 tegn.");
          return;
        }
        if (description.trim().length < 20) {
          toast.error("Beskrivelse må være minst 20 tegn.");
          return;
        }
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
      setStep(3);
    }
  }

  function handleBack() {
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  }

  function handleEditStep(targetStep: 1 | 2) {
    setStep(targetStep);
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Hjem
        </Link>
        <span className="mx-2">&gt;</span>
        <span className="text-foreground">Legg ut jobb</span>
      </nav>

      {/* Page title */}
      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        Legg ut en jobb
      </h1>

      {/* Step Indicator */}
      <div className="mt-8 mb-10">
        <div className="flex items-center">
          {stepLabels.map((label, index) => {
            const stepNumber = (index + 1) as 1 | 2 | 3;
            const isCompleted = step > stepNumber;
            const isCurrent = step === stepNumber;

            return (
              <div key={label} className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : isCurrent
                          ? "bg-primary text-primary-foreground"
                          : "border-2 border-sand-200 text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      stepNumber
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      isCurrent || isCompleted
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </div>

                {index < stepLabels.length - 1 && (
                  <div
                    className={`mx-4 h-px w-12 sm:w-20 ${
                      isCompleted ? "bg-primary" : "bg-sand-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main content */}
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {/* Step 1: Category Selection */}
          {step === 1 && (
            <div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {categories.map((category) => {
                  const isSelected = selectedCategoryId === category.id;
                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className={`group flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-teal-50 shadow-sm"
                          : "border-sand-200 bg-white hover:border-primary/30 hover:shadow-sm"
                      }`}
                    >
                      {category.icon ? (
                        <Image
                          src={category.icon}
                          alt={category.name}
                          width={96}
                          height={96}
                          className="h-24 w-24"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-sand-100">
                          <span className="text-3xl text-muted-foreground">
                            ?
                          </span>
                        </div>
                      )}
                      <span
                        className={`text-sm font-medium ${
                          isSelected
                            ? "text-primary"
                            : "text-foreground group-hover:text-primary"
                        } transition-colors`}
                      >
                        {category.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8">
                <Button
                  variant="cta"
                  size="lg"
                  disabled={!canProceedStep1}
                  onClick={handleNext}
                >
                  Gå videre
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Job Details Form */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Title */}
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
                />
                <p className="text-xs text-muted-foreground">
                  {title.length}/100 tegn
                </p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Beskrivelse <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Beskriv oppdraget i detalj. Hva trenger du hjelp med? Omfang, materialer, spesielle ønsker..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={2000}
                  className="min-h-32"
                />
                <p className="text-xs text-muted-foreground">
                  {description.length}/2000 tegn
                </p>
              </div>

              {/* City + Postal code grid */}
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

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">Adresse (valgfritt)</Label>
                <Input
                  id="address"
                  placeholder="F.eks. Storgata 1"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {/* Budget grid */}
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

              {/* Deadline */}
              <div className="space-y-2">
                <Label htmlFor="deadline">Ønsket frist (valgfritt)</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>

              {/* Image upload */}
              <div className="space-y-2">
                <Label>Bilder (valgfritt)</Label>
                <ImageUploadZone
                  images={images}
                  onImagesChange={setImages}
                  maxImages={5}
                />
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-3 pt-4">
                <Button variant="outline" size="lg" onClick={handleBack}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Tilbake
                </Button>
                <Button variant="cta" size="lg" onClick={handleNext}>
                  Gå videre
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="rounded-xl border border-sand-200 overflow-hidden">
                {/* Category section */}
                <div className="flex items-center justify-between border-b border-sand-200 bg-sand-50 px-5 py-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Kategori
                  </h3>
                  <button
                    onClick={() => handleEditStep(1)}
                    className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Rediger
                  </button>
                </div>
                <div className="px-5 py-4 bg-white">
                  <div className="flex items-center gap-3">
                    {selectedCategory?.icon && (
                      <Image
                        src={selectedCategory.icon}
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
                </div>

                {/* Details section */}
                <div className="flex items-center justify-between border-b border-t border-sand-200 bg-sand-50 px-5 py-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Jobbdetaljer
                  </h3>
                  <button
                    onClick={() => handleEditStep(2)}
                    className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Rediger
                  </button>
                </div>
                <div className="px-5 py-4 bg-white space-y-4">
                  {/* Title */}
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Tittel
                    </p>
                    <p className="font-medium text-foreground">{title}</p>
                  </div>

                  {/* Description */}
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                      Beskrivelse
                    </p>
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                      {description}
                    </p>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                        Sted
                      </p>
                      <p className="text-sm text-foreground">
                        {city} {postalCode}
                        {address && `, ${address}`}
                      </p>
                    </div>
                  </div>

                  {/* Budget */}
                  {(budgetMin || budgetMax) && (
                    <div className="flex items-start gap-2">
                      <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                          Budsjett
                        </p>
                        <p className="text-sm text-foreground">
                          {budgetMin && budgetMax
                            ? `${Number(budgetMin).toLocaleString("nb-NO")} – ${Number(budgetMax).toLocaleString("nb-NO")} kr`
                            : budgetMin
                              ? `Fra ${Number(budgetMin).toLocaleString("nb-NO")} kr`
                              : `Opp til ${Number(budgetMax).toLocaleString("nb-NO")} kr`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Deadline */}
                  {deadline && (
                    <div className="flex items-start gap-2">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                          Frist
                        </p>
                        <p className="text-sm text-foreground">
                          {new Date(deadline).toLocaleDateString("nb-NO", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Images */}
                  {images.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Bilder ({images.length})
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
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
                              sizes="(max-width: 640px) 33vw, 20vw"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3 pt-2">
                <Button variant="outline" size="lg" onClick={handleBack}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Tilbake
                </Button>
                <Button
                  variant="cta"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                      Publiserer...
                    </>
                  ) : (
                    "Publiser jobb"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Tips Sidebar */}
        <div className="hidden lg:block">
          <div className="rounded-xl border border-sand-200 overflow-hidden">
            <div className="bg-sand-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-foreground">
                Tips til oppdraget
              </h3>
            </div>
            <div className="bg-white p-5 space-y-4">
              {tips.map((tip) => (
                <div key={tip} className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
