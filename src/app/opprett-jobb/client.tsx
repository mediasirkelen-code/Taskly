"use client";

import { useState, useMemo, useEffect, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Pencil,
  Loader2,
  CalendarDays,
  MapPin,
  Banknote,
  CheckCircle,
  Briefcase,
  FileText,
  Search,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  wizardCategoryGroups,
  findGroupBySlug,
  findGroupForWizardSlug,
  type CategoryGroup,
} from "@/data/categories";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageUploadZone,
  type UploadedImage,
} from "@/components/jobs/image-upload-zone";
import { PostalCodeInput } from "@/components/ui/postal-code-input";
import { createJob } from "@/lib/actions/jobs";
import { createMultiPartJob } from "@/lib/actions/job-parts";
import { autoSignUpAndCreateJob } from "@/lib/actions/auth";
import { HERO_PREFILL_KEY, type HeroPrefillData } from "@/types/hero-prefill";
import { PartDetailForm, type PartDetail } from "@/components/wizard/part-detail-form";
import { PartSummaryPanel } from "@/components/wizard/part-summary-panel";
import { AiCategoryChat } from "@/components/wizard/ai-category-chat";
import { Layers, Sparkles, Mail } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
};

type RepostData = {
  title: string;
  description: string;
  city: string | null;
  postal_code: string | null;
  address: string | null;
  budget_min: number | null;
  budget_max: number | null;
  deadline: string | null;
  category_ids: string[];
  image_paths: string[];
};

interface OpprettJobbClientProps {
  categories: Category[];
  repostData?: RepostData | null;
  isAuthenticated: boolean;
}

const SINGLE_STEPS = [
  { label: "Kategori", icon: Briefcase },
  { label: "Detaljer", icon: FileText },
  { label: "Sted", icon: MapPin },
  { label: "Bekreft", icon: CheckCircle },
];

const MULTI_STEPS = [
  { label: "Kategori", icon: Briefcase },
  { label: "Detaljer", icon: FileText },
  { label: "Deljobber", icon: Layers },
  { label: "Sted", icon: MapPin },
  { label: "Bekreft", icon: CheckCircle },
];

export function OpprettJobbClient({ categories, repostData, isAuthenticated }: OpprettJobbClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // ?kategori= param handling
  const kategoriParam = searchParams.get("kategori");
  const groupInfo = useMemo(
    () => (kategoriParam ? findGroupBySlug(kategoriParam) : null),
    [kategoriParam]
  );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const [step, setStep] = useState(1);
  const [useAiChat, setUseAiChat] = useState(!kategoriParam); // Default to AI chat unless kategori param is set

  // Unauthenticated flow state
  const [showEmailField, setShowEmailField] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  // Step 1: Categories (multi-select)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    () => repostData?.category_ids ?? []
  );
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(groupInfo ? [groupInfo.groupTitle] : [])
  );
  const [categorySearch, setCategorySearch] = useState("");

  // Step 2: Title + Description + Images
  const [title, setTitle] = useState(() => repostData?.title ?? "");
  const [description, setDescription] = useState(() => repostData?.description ?? "");
  const [images, setImages] = useState<UploadedImage[]>(() =>
    repostData?.image_paths.map((path) => ({
      storagePath: path,
      previewUrl: `${supabaseUrl}/storage/v1/object/public/job-images/${path}`,
    })) ?? []
  );

  // Step 3 (multi): Per-part details
  const [partDetails, setPartDetails] = useState<PartDetail[]>([]);

  // Step 3/4: Location + Budget + Deadline
  const [city, setCity] = useState(() => repostData?.city ?? "");
  const [postalCode, setPostalCode] = useState(() => repostData?.postal_code ?? "");
  const [address, setAddress] = useState(() => repostData?.address ?? "");
  const [budgetMin, setBudgetMin] = useState(() =>
    repostData?.budget_min != null ? String(repostData.budget_min) : ""
  );
  const [budgetMax, setBudgetMax] = useState(() =>
    repostData?.budget_max != null ? String(repostData.budget_max) : ""
  );
  const [deadline, setDeadline] = useState("");

  // Multi-part: user choice for cross-group categories
  const [multiPartChoice, setMultiPartChoice] = useState<'single' | 'multi' | null>(null);

  // Build a slug→id lookup from DB categories
  const slugToId = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.slug, c.id);
    return map;
  }, [categories]);

  // Build id→category lookup
  const idToCategory = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  // Compute distinct wizard groups from selected categories
  const distinctGroups = useMemo(() => {
    const groups = new Set<string>();
    for (const catId of selectedCategoryIds) {
      const cat = idToCategory.get(catId);
      if (cat) {
        const group = findGroupForWizardSlug(cat.slug);
        if (group) groups.add(group);
      }
    }
    return groups;
  }, [selectedCategoryIds, idToCategory]);

  const isCrossGroup = distinctGroups.size >= 2;

  const isMultiPart = isCrossGroup && multiPartChoice === 'multi';

  // Reset choice when cross-group state becomes false
  useEffect(() => {
    if (!isCrossGroup) setMultiPartChoice(null);
  }, [isCrossGroup]);

  // Prefill from sessionStorage (hero AI chat flow)
  useEffect(() => {
    const prefilled = searchParams.get("prefilled");
    if (prefilled !== "1") return;

    try {
      const raw = sessionStorage.getItem(HERO_PREFILL_KEY);
      if (!raw) return;

      const data: HeroPrefillData = JSON.parse(raw);
      sessionStorage.removeItem(HERO_PREFILL_KEY);

      // Map slugs to category IDs
      const ids = data.categorySlugs
        .map((slug) => slugToId.get(slug))
        .filter((id): id is string => !!id);

      if (ids.length > 0) setSelectedCategoryIds(ids);
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      if (data.city) setCity(data.city);
      if (data.postalCode) setPostalCode(data.postalCode);
      if (data.budgetMin) setBudgetMin(data.budgetMin);
      if (data.budgetMax) setBudgetMax(data.budgetMax);

      // Jump to review step
      setStep(SINGLE_STEPS.length);
    } catch {
      // Invalid data — stay on step 1
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const STEP_META = isMultiPart ? MULTI_STEPS : SINGLE_STEPS;
  const TOTAL_STEPS = STEP_META.length;

  // Sync part details when selected categories change (for multi-part)
  function syncPartDetails() {
    setPartDetails((prev) => {
      const existingMap = new Map(prev.map((p) => [p.categoryId, p]));
      return selectedCategoryIds.map((catId) => {
        const existing = existingMap.get(catId);
        if (existing) return existing;
        const cat = idToCategory.get(catId);
        return {
          categoryId: catId,
          categorySlug: cat?.slug ?? "",
          categoryName: cat?.name ?? "",
          description: "",
          budgetMin: "",
          budgetMax: "",
        };
      });
    });
  }

  function handlePartChange(index: number, field: keyof PartDetail, value: string) {
    setPartDetails((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  }

  // Category search filtering
  const filteredGroups = useMemo(() => {
    if (!categorySearch.trim()) return wizardCategoryGroups;
    const q = categorySearch.toLowerCase();
    return wizardCategoryGroups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            group.title.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [categorySearch]);

  const visibleGroups = useMemo(() => {
    if (categorySearch.trim()) {
      return new Set(filteredGroups.map((g) => g.title));
    }
    return expandedGroups;
  }, [categorySearch, filteredGroups, expandedGroups]);

  function toggleGroup(title: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  function toggleCategory(slug: string) {
    const id = slugToId.get(slug);
    if (!id) return;
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  // For AI chat: get selected slugs and toggle by slug
  const selectedSlugs = useMemo(() => {
    return selectedCategoryIds
      .map((id) => idToCategory.get(id)?.slug)
      .filter((s): s is string => !!s);
  }, [selectedCategoryIds, idToCategory]);

  function toggleSlugFromAi(slug: string) {
    toggleCategory(slug);
  }

  function selectedCountInGroup(group: CategoryGroup) {
    return group.items.filter((i) => {
      const id = slugToId.get(i.slug);
      return id && selectedCategoryIds.includes(id);
    }).length;
  }

  // Step mapping: which logical step is at which number
  const locationStep = isMultiPart ? 4 : 3;
  const reviewStep = TOTAL_STEPS;
  const partsStep = isMultiPart ? 3 : -1; // -1 = doesn't exist for single

  // Validation per step
  function canProceed(): boolean {
    switch (step) {
      case 1:
        if (selectedCategoryIds.length === 0) return false;
        if (isCrossGroup && multiPartChoice === null) return false;
        return true;
      case 2:
        return title.trim().length >= 5 && description.trim().length >= 20;
      default:
        if (step === partsStep) {
          return partDetails.every((p) => p.description.trim().length >= 10);
        }
        if (step === locationStep) {
          return city.trim().length >= 1 && /^\d{4}$/.test(postalCode);
        }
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
    if (step === partsStep && !canProceed()) {
      toast.error("Hver deljobb må ha en beskrivelse på minst 10 tegn.");
      return;
    }
    if (step === locationStep && !canProceed()) {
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
    // Sync part details when moving from step 2 to step 3 in multi-part mode
    if (step === 2 && isMultiPart) {
      syncPartDetails();
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1);
  }

  function handleUnauthSubmit() {
    if (!showEmailField) {
      setShowEmailField(true);
      return;
    }

    if (!signupEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) {
      setEmailError("Oppgi en gyldig e-postadresse");
      return;
    }

    setEmailError("");
    startTransition(async () => {
      const result = await autoSignUpAndCreateJob({
        email: signupEmail,
        jobData: {
          title: title.trim(),
          description: description.trim(),
          category_ids: selectedCategoryIds,
          city: city.trim(),
          postal_code: postalCode.trim(),
          address: address.trim() || undefined,
          budget_min: budgetMin ? parseFloat(budgetMin) : undefined,
          budget_max: budgetMax ? parseFloat(budgetMax) : undefined,
          deadline: deadline || undefined,
        },
      });

      if (result.error) {
        if ("existingUser" in result && result.existingUser) {
          setEmailError(result.error);
        } else {
          toast.error(result.error);
        }
        return;
      }

      if (result.success && result.jobId) {
        toast.success("Oppdraget er publisert! Sjekk e-posten din for å sette passord.");
        router.push(`/mine-jobber/${result.jobId}`);
      }
    });
  }

  function handleSubmit() {
    startTransition(async () => {
      if (isMultiPart) {
        // Multi-part job creation
        const result = await createMultiPartJob({
          title: title.trim(),
          description: description.trim(),
          city: city.trim(),
          postal_code: postalCode.trim(),
          address: address.trim() || undefined,
          deadline: deadline || undefined,
          parts: partDetails.map((p) => ({
            category_id: p.categoryId,
            description: p.description.trim(),
            budget_min: p.budgetMin ? parseFloat(p.budgetMin) : undefined,
            budget_max: p.budgetMax ? parseFloat(p.budgetMax) : undefined,
          })),
          image_paths: images.map((img) => img.storagePath),
        });

        if (result.error) {
          toast.error(result.error);
          return;
        }
        if (result.success && result.jobId) {
          toast.success("Oppdraget er publisert!");
          router.push(`/mine-jobber/${result.jobId}`);
        }
      } else {
        // Single job creation (existing flow)
        const formData = new FormData();
        formData.set("title", title.trim());
        formData.set("description", description.trim());
        formData.set("category_ids", JSON.stringify(selectedCategoryIds));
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
          router.push(`/mine-jobber/${result.jobId}`);
        }
      }
    });
  }

  // Helpers for review step
  const selectedCats = categories.filter((c) =>
    selectedCategoryIds.includes(c.id)
  );

  return (
    <div className="min-h-[80vh] bg-cream">
      {/* ── Content ── */}
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        {/* ── Step indicator ── */}
        <div className="mb-8 overflow-hidden rounded-[14px] border border-sandstone bg-white">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            {STEP_META.map((s, i) => {
              const stepNum = i + 1;
              const isActive = step === stepNum;
              const isCompleted = step > stepNum;
              return (
                <div key={s.label} className="flex shrink-0 items-center gap-2 sm:gap-3">
                  {i > 0 && (
                    <div
                      className={`hidden h-px w-6 sm:block sm:w-10 md:w-16 ${
                        step > i ? "bg-coral-500" : "bg-navy-100"
                      }`}
                    />
                  )}
                  <button
                    onClick={() => {
                      if (isCompleted) setStep(stepNum);
                    }}
                    disabled={!isCompleted}
                    className={`flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-coral-50 text-coral-700"
                        : isCompleted
                          ? "text-navy-600 cursor-pointer hover:bg-navy-600/5"
                          : "text-dim"
                    }`}
                  >
                    <span
                      className={`flex size-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        isActive
                          ? "bg-coral-600 text-white shadow-sm shadow-coral-600/25"
                          : isCompleted
                            ? "bg-navy-600 text-white"
                            : "bg-navy-100 text-dim"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="size-3.5" strokeWidth={3} />
                      ) : (
                        stepNum
                      )}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        {/* ═══════════ Step 1: Categories (multi-select) ═══════════ */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={Briefcase}
              title="Hva slags jobb er det?"
              subtitle={useAiChat
                ? "Beskriv jobben din, så hjelper vi deg med å velge riktige kategorier."
                : "Velg alle kategorier som passer. Du kan velge flere."}
            />

            {/* AI Chat mode */}
            {useAiChat && (
              <>
                <AiCategoryChat
                  selectedSlugs={selectedSlugs}
                  onToggleSlug={toggleSlugFromAi}
                  onSwitchToManual={() => setUseAiChat(false)}
                />

                {/* Selected pills (also shown in AI mode) */}
                {selectedCategoryIds.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedCategoryIds.map((id) => {
                      const cat = categories.find((c) => c.id === id);
                      if (!cat) return null;
                      return (
                        <button
                          key={id}
                          onClick={() =>
                            setSelectedCategoryIds((prev) =>
                              prev.filter((c) => c !== id)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-coral-50 border border-coral-600/20 px-2.5 py-1 text-xs font-medium text-coral-700 transition-colors hover:bg-coral-100 cursor-pointer"
                        >
                          {cat.name}
                          <X className="size-3" />
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="mt-3 text-xs text-dim">
                  {selectedCategoryIds.length === 0
                    ? "Velg minst 1 tjeneste for å fortsette"
                    : `${selectedCategoryIds.length} tjeneste(r) valgt`}
                </p>

                {isCrossGroup && <MultiPartChoiceCards choice={multiPartChoice} onChange={setMultiPartChoice} />}

                <StepNav
                  onBack={handleBack}
                  onNext={handleNext}
                  nextDisabled={!canProceed()}
                  isFirst
                />
              </>
            )}

            {/* Manual category picker mode */}
            {!useAiChat && (
              <>
              {/* Switch to AI button */}
              <button
                onClick={() => setUseAiChat(true)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-sandstone bg-white px-3 py-1.5 text-xs font-medium text-navy-600 hover:border-navy-600/30 transition-colors cursor-pointer"
              >
                <Sparkles className="size-3.5" />
                Bruk AI-assistent i stedet
              </button>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim" />
              <Input
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Søk etter tjeneste..."
                className="bg-white pl-9 pr-9"
              />
              {categorySearch && (
                <button
                  onClick={() => setCategorySearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-ink cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {/* Selected pills */}
            {selectedCategoryIds.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedCategoryIds.map((id) => {
                  const cat = categories.find((c) => c.id === id);
                  if (!cat) return null;
                  return (
                    <button
                      key={id}
                      onClick={() =>
                        setSelectedCategoryIds((prev) =>
                          prev.filter((c) => c !== id)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-coral-50 border border-coral-600/20 px-2.5 py-1 text-xs font-medium text-coral-700 transition-colors hover:bg-coral-100 cursor-pointer"
                    >
                      {cat.name}
                      <X className="size-3" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Expandable groups */}
            <div className="mt-4 space-y-2">
              {filteredGroups.map((group) => {
                const isExpanded = visibleGroups.has(group.title);
                const selectedCount = selectedCountInGroup(group);
                return (
                  <div
                    key={group.title}
                    className="overflow-hidden rounded-[14px] border border-sandstone bg-white transition-shadow hover:shadow-sm"
                  >
                    <button
                      onClick={() => toggleGroup(group.title)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-page cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-base font-semibold text-ink">
                          {group.title}
                        </span>
                        {selectedCount > 0 && (
                          <span className="flex size-5 items-center justify-center rounded-full bg-coral-600 text-[10px] font-bold text-white shadow-sm shadow-coral-600/25">
                            {selectedCount}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-dim">
                          {group.items.length}
                        </span>
                        <ChevronDown
                          className={`size-4 text-dim transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-sandstone bg-page/50 px-3 py-3">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {group.items.map((cat) => {
                            const catId = slugToId.get(cat.slug);
                            const isSelected =
                              !!catId && selectedCategoryIds.includes(catId);
                            const isPreHighlighted =
                              !isSelected &&
                              selectedCategoryIds.length === 0 &&
                              cat.slug === kategoriParam;
                            return (
                              <button
                                key={cat.slug}
                                onClick={() => toggleCategory(cat.slug)}
                                className={`group flex items-center gap-3 rounded-[14px] border-2 px-3 py-3 text-left transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-coral-600 bg-coral-50 shadow-sm shadow-coral-600/10"
                                    : isPreHighlighted
                                      ? "border-coral-600/50 bg-coral-50/50 shadow-sm"
                                      : "border-transparent bg-white hover:border-edge hover:shadow-sm"
                                }`}
                              >
                                <CategoryIcon
                                  slug={cat.slug}
                                  name={cat.name}
                                  size={48}
                                  className="shrink-0"
                                />
                                <span
                                  className={`text-sm font-medium leading-tight ${
                                    isSelected || isPreHighlighted
                                      ? "text-navy-600"
                                      : "text-ink"
                                  }`}
                                >
                                  {cat.name}
                                </span>
                                {isSelected && (
                                  <Check className="ml-auto size-3.5 shrink-0 text-coral-700" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {filteredGroups.length === 0 && (
              <p className="mt-6 text-center text-sm text-dim">
                Ingen tjenester matcher &ldquo;{categorySearch}&rdquo;
              </p>
            )}

            <p className="mt-3 text-xs text-dim">
              {selectedCategoryIds.length === 0
                ? "Velg minst 1 tjeneste for å fortsette"
                : `${selectedCategoryIds.length} tjeneste(r) valgt`}
            </p>

            {isCrossGroup && <MultiPartChoiceCards choice={multiPartChoice} onChange={setMultiPartChoice} />}

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
              isFirst
            />
            </>
            )}
          </div>
        )}

        {/* ═══════════ Step 2: Title + Description + Images ═══════════ */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={FileText}
              title="Fortell om jobben"
              subtitle="Tittel, beskrivelse og ev. bilder hjelper håndverkere å forstå oppdraget."
            />

            <div className="space-y-4">
              <div className="overflow-hidden rounded-[14px] border border-sandstone bg-white">
                <div className="p-5 space-y-5">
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
                  <p className="text-xs text-dim">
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
                  <p className="text-xs text-dim">
                    {description.length}/2000
                  </p>
                </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-[14px] border border-sandstone bg-white">
                <div className="p-5">
                  <Label className="mb-3 block">
                    Bilder{" "}
                    <span className="text-dim font-normal">
                      (valgfritt)
                    </span>
                  </Label>
                  <ImageUploadZone
                    images={images}
                    onImagesChange={setImages}
                    maxImages={5}
                  />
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

        {/* ═══════════ Step 3 (multi only): Per-part details ═══════════ */}
        {step === partsStep && isMultiPart && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={Layers}
              title="Beskriv hver deljobb"
              subtitle="Gi en beskrivelse og valgfritt budsjett for hver kategori."
            />

            <div className="flex flex-col gap-6 md:flex-row">
              <div className="flex-1 min-w-0">
                <PartDetailForm
                  parts={partDetails}
                  onPartChange={handlePartChange}
                />
              </div>
              <div className="hidden md:block w-72 xl:w-80 shrink-0">
                <PartSummaryPanel parts={partDetails} />
              </div>
            </div>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
            />
          </div>
        )}

        {/* ═══════════ Location + Budget step ═══════════ */}
        {step === locationStep && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={MapPin}
              title={isMultiPart ? "Sted og frist" : "Sted og budsjett"}
              subtitle={isMultiPart
                ? "Hvor skal jobben utføres? Frist er valgfritt."
                : "Hvor skal jobben utføres? Budsjett og frist er valgfritt."}
            />

            <div className="flex flex-col gap-6 md:flex-row">
              <div className="flex-1 min-w-0 space-y-4">
                <div className="overflow-hidden rounded-[14px] border border-sandstone bg-white">
                  <div className="p-5 space-y-5">
                  <PostalCodeInput
                    postalCode={postalCode}
                    cityName={city}
                    onPostalCodeChange={(pc, cn) => {
                      setPostalCode(pc);
                      setCity(cn);
                    }}
                    autoFocus
                  />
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
                </div>

                {!isMultiPart && (
                  <div className="overflow-hidden rounded-[14px] border border-sandstone bg-white">
                    <div className="p-5 space-y-5">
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
                    </div>
                  </div>
                )}

                <div className="overflow-hidden rounded-[14px] border border-sandstone bg-white">
                  <div className="p-5">
                    <div className="space-y-2">
                      <Label htmlFor="deadline">Ønsket frist (valgfritt)</Label>
                      <Input
                        id="deadline"
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {isMultiPart && (
                <div className="hidden md:block w-72 xl:w-80 shrink-0">
                  <PartSummaryPanel parts={partDetails} />
                </div>
              )}
            </div>

            <StepNav
              onBack={handleBack}
              onNext={handleNext}
              nextDisabled={!canProceed()}
            />
          </div>
        )}

        {/* ═══════════ Review step ═══════════ */}
        {step === reviewStep && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <StepHeader
              icon={CheckCircle}
              title="Ser alt riktig ut?"
              subtitle="Gå gjennom detaljene før du publiserer."
            />

            <div className="space-y-4">
              {/* Categories */}
              <ReviewSection title="Kategorier" onEdit={() => setStep(1)}>
                <div className="flex flex-wrap gap-2">
                  {selectedCats.map((cat) => (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-coral-50 border border-coral-600/20 px-3 py-1 text-xs font-medium text-coral-700"
                    >
                      <CategoryIcon
                        slug={cat.slug}
                        name={cat.name}
                        size={16}
                        className="h-4 w-4"
                      />
                      {cat.name}
                    </span>
                  ))}
                </div>
              </ReviewSection>

              {/* Job details */}
              <ReviewSection title="Jobbdetaljer" onEdit={() => setStep(2)}>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-dim mb-0.5">
                      Tittel
                    </p>
                    <p className="font-medium text-ink">{title}</p>
                  </div>
                  <div>
                    <p className="text-xs text-dim mb-0.5">
                      Beskrivelse
                    </p>
                    <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              </ReviewSection>

              {/* Images */}
              {images.length > 0 && (
                <ReviewSection
                  title={`Bilder (${images.length})`}
                  onEdit={() => setStep(2)}
                >
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {images.map((img, index) => (
                      <div
                        key={img.storagePath}
                        className="relative aspect-square overflow-hidden rounded-[10px] border border-sandstone"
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

              {/* Per-part details (multi-part only) */}
              {isMultiPart && partDetails.length > 0 && (
                <ReviewSection title={`Deljobber (${partDetails.length})`} onEdit={() => setStep(partsStep)}>
                  <div className="space-y-3">
                    {partDetails.map((part) => (
                      <div key={part.categoryId} className="rounded-[14px] bg-page p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <CategoryIcon slug={part.categorySlug} name={part.categoryName} size={20} className="shrink-0" />
                          <p className="text-sm font-semibold text-ink">{part.categoryName}</p>
                        </div>
                        <p className="text-xs text-dim line-clamp-2">{part.description}</p>
                        {(part.budgetMin || part.budgetMax) && (
                          <p className="text-xs font-medium text-navy-600 mt-1">
                            {part.budgetMin && part.budgetMax
                              ? `${Number(part.budgetMin).toLocaleString("nb-NO")}–${Number(part.budgetMax).toLocaleString("nb-NO")} kr`
                              : part.budgetMin
                                ? `Fra ${Number(part.budgetMin).toLocaleString("nb-NO")} kr`
                                : `Opp til ${Number(part.budgetMax).toLocaleString("nb-NO")} kr`}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </ReviewSection>
              )}

              {/* Location */}
              <ReviewSection title="Sted" onEdit={() => setStep(locationStep)}>
                <div className="flex items-center gap-2 text-sm text-ink">
                  <MapPin className="size-4 text-dim shrink-0" />
                  {city} {postalCode}
                  {address && `, ${address}`}
                </div>
              </ReviewSection>

              {/* Budget + deadline (single-part only shows budget; multi-part shows only deadline) */}
              {(!isMultiPart && (budgetMin || budgetMax || deadline)) && (
                <ReviewSection
                  title="Budsjett og frist"
                  onEdit={() => setStep(locationStep)}
                >
                  <div className="space-y-2 text-sm text-ink">
                    {(budgetMin || budgetMax) && (
                      <div className="flex items-center gap-2">
                        <Banknote className="size-4 text-dim shrink-0" />
                        {budgetMin && budgetMax
                          ? `${Number(budgetMin).toLocaleString("nb-NO")} – ${Number(budgetMax).toLocaleString("nb-NO")} kr`
                          : budgetMin
                            ? `Fra ${Number(budgetMin).toLocaleString("nb-NO")} kr`
                            : `Opp til ${Number(budgetMax).toLocaleString("nb-NO")} kr`}
                      </div>
                    )}
                    {deadline && (
                      <div className="flex items-center gap-2">
                        <CalendarDays className="size-4 text-dim shrink-0" />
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
              {isMultiPart && deadline && (
                <ReviewSection title="Frist" onEdit={() => setStep(locationStep)}>
                  <div className="flex items-center gap-2 text-sm text-ink">
                    <CalendarDays className="size-4 text-dim shrink-0" />
                    {new Date(deadline).toLocaleDateString("nb-NO", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </ReviewSection>
              )}
            </div>

            {/* Submit */}
            <div className="mt-10 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="lg" onClick={handleBack}>
                  <ChevronLeft className="size-4" />
                  Tilbake
                </Button>
                {isAuthenticated ? (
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
                ) : (
                  <Button
                    variant="cta"
                    size="lg"
                    onClick={handleUnauthSubmit}
                    disabled={isPending}
                    className="flex-1"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Publiserer...
                      </>
                    ) : showEmailField ? (
                      "Opprett konto og publiser"
                    ) : (
                      "Publiser jobb"
                    )}
                  </Button>
                )}
              </div>

              {/* Inline email field for unauthenticated users */}
              {!isAuthenticated && showEmailField && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden rounded-[14px] border border-sandstone bg-white p-5 space-y-3">
                  <p className="text-sm text-ink">
                    Vi oppretter en konto for deg. Du far e-post for a sette passord.
                  </p>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim" />
                    <Input
                      type="email"
                      placeholder="din@epost.no"
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value);
                        setEmailError("");
                      }}
                      className="pl-9"
                      autoFocus
                    />
                  </div>
                  {emailError && (
                    <p className="text-xs text-coral-700">
                      {emailError}{" "}
                      {emailError.includes("allerede registrert") && (
                        <a
                          href={`/logg-inn?redirect=/opprett-jobb&prefilled=1`}
                          className="underline font-medium text-navy-600 hover:text-navy-800"
                        >
                          Logg inn
                        </a>
                      )}
                    </p>
                  )}
                </div>
              )}

              <p className="text-center text-xs text-dim flex items-center justify-center gap-1.5">
                <CheckCircle className="size-3.5 text-navy-600" />
                Gratis og uforpliktende — du velger selv hvem du jobber med.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function StepHeader({
  title,
  subtitle,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-dim">{subtitle}</p>
    </div>
  );
}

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
    <div className="mt-10 flex items-center justify-between">
      {isFirst ? (
        <Link
          href="/"
          className="flex items-center gap-1 text-sm font-medium text-dim hover:text-ink transition-colors"
        >
          <ChevronLeft className="size-4" />
          Avbryt
        </Link>
      ) : (
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm font-medium text-dim hover:text-ink transition-colors cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          Tilbake
        </button>
      )}
      <div className="flex items-center gap-3">
        {skipLabel && (
          <button
            onClick={onNext}
            className="text-sm font-medium text-dim hover:text-ink transition-colors cursor-pointer"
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

function MultiPartChoiceCards({
  choice,
  onChange,
}: {
  choice: 'single' | 'multi' | null;
  onChange: (v: 'single' | 'multi') => void;
}) {
  return (
    <div className="mt-6">
      <p className="text-sm font-semibold text-ink mb-3">
        Hvordan vil du organisere oppdraget?
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange('single')}
          className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer ${
            choice === 'single'
              ? 'border-coral-600 bg-coral-50/50'
              : 'border-sandstone bg-white hover:border-navy-600/20'
          }`}
        >
          <span className="text-sm font-semibold text-ink">En jobb</span>
          <p className="mt-1 text-xs text-dim leading-relaxed">
            En bedrift tar hele oppdraget
          </p>
        </button>
        <button
          type="button"
          onClick={() => onChange('multi')}
          className={`rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer ${
            choice === 'multi'
              ? 'border-coral-600 bg-coral-50/50'
              : 'border-sandstone bg-white hover:border-navy-600/20'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Layers className="size-3.5 text-navy-600" />
            <span className="text-sm font-semibold text-ink">Deljobber</span>
          </div>
          <p className="mt-1 text-xs text-dim leading-relaxed">
            Ulike bedrifter per fagområde
          </p>
        </button>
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
    <div className="rounded-[14px] border border-sandstone bg-white overflow-hidden">
      <div className="flex items-center justify-between bg-page px-5 py-3 border-b border-sandstone">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <button
          onClick={onEdit}
          className="flex items-center gap-1 text-xs text-coral-700 hover:underline cursor-pointer"
        >
          <Pencil className="size-3" />
          Endre
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
