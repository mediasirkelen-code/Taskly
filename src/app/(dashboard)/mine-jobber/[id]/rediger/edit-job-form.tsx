"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Loader2,
  Search,
  X,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  categoryGroups,
  type CategoryGroup,
} from "@/data/categories";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  ImageUploadZone,
  type UploadedImage,
} from "@/components/jobs/image-upload-zone";
import { PostalCodeInput } from "@/components/ui/postal-code-input";
import { updateJob, deleteJobImage } from "@/lib/actions/jobs";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
};

type JobForEdit = {
  id: string;
  title: string;
  description: string;
  city: string | null;
  postal_code: string | null;
  address: string | null;
  budget_min: number | null;
  budget_max: number | null;
  deadline: string | null;
  status: string;
  consumer_id: string;
  category_ids: string[];
  images: { id: string; storage_path: string; sort_order: number }[];
  hasBids: boolean;
};

interface EditJobFormProps {
  job: JobForEdit;
  categories: Category[];
}

export function EditJobForm({ job, categories }: EditJobFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  // Form state
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    () => job.category_ids
  );
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set<string>()
  );
  const [categorySearch, setCategorySearch] = useState("");

  const [title, setTitle] = useState(() => job.title);
  const [description, setDescription] = useState(() => job.description);

  const [city, setCity] = useState(() => job.city ?? "");
  const [postalCode, setPostalCode] = useState(() => job.postal_code ?? "");
  const [address, setAddress] = useState(() => job.address ?? "");

  const [budgetMin, setBudgetMin] = useState(() =>
    job.budget_min != null ? String(job.budget_min) : ""
  );
  const [budgetMax, setBudgetMax] = useState(() =>
    job.budget_max != null ? String(job.budget_max) : ""
  );
  const [deadline, setDeadline] = useState(() => job.deadline ?? "");

  // Existing images (from DB) + newly uploaded images
  const [existingImages, setExistingImages] = useState(() => job.images);
  const [newImages, setNewImages] = useState<UploadedImage[]>([]);

  const { hasBids } = job;

  // Build slug-to-id lookup
  const slugToId = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.slug, c.id);
    return map;
  }, [categories]);

  // Category search filtering
  const filteredGroups = useMemo(() => {
    if (!categorySearch.trim()) return categoryGroups;
    const q = categorySearch.toLowerCase();
    return categoryGroups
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

  function selectedCountInGroup(group: CategoryGroup) {
    return group.items.filter((i) => {
      const id = slugToId.get(i.slug);
      return id && selectedCategoryIds.includes(id);
    }).length;
  }

  function handleRemoveExistingImage(imageId: string) {
    startTransition(async () => {
      const result = await deleteJobImage(imageId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
      toast.success("Bildet ble slettet");
    });
  }

  function handleSubmit() {
    // Validate
    if (!hasBids) {
      if (selectedCategoryIds.length === 0) {
        toast.error("Velg minst en kategori.");
        return;
      }
      if (title.trim().length < 5) {
        toast.error("Tittel m\u00e5 v\u00e6re minst 5 tegn.");
        return;
      }
      if (city.trim().length < 1) {
        toast.error("By er p\u00e5krevd.");
        return;
      }
      if (!/^\d{4}$/.test(postalCode)) {
        toast.error("Postnummer m\u00e5 v\u00e6re 4 siffer.");
        return;
      }
    }
    if (description.trim().length < 20) {
      toast.error("Beskrivelse m\u00e5 v\u00e6re minst 20 tegn.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.set("description", description.trim());

      if (!hasBids) {
        formData.set("title", title.trim());
        formData.set("category_ids", JSON.stringify(selectedCategoryIds));
        formData.set("city", city.trim());
        formData.set("postal_code", postalCode.trim());
        if (address.trim()) formData.set("address", address.trim());
        if (budgetMin) formData.set("budget_min", budgetMin);
        if (budgetMax) formData.set("budget_max", budgetMax);
        if (deadline) formData.set("deadline", deadline);
      }

      // Include newly uploaded images
      for (const img of newImages) {
        formData.append("image_paths", img.storagePath);
      }

      const result = await updateJob(job.id, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Endringene ble lagret!");
      router.push(`/mine-jobber/${job.id}`);
    });
  }

  const totalImageCount = existingImages.length + newImages.length;
  const maxImages = 5;

  return (
    <div className="space-y-6">
      <Link
        href={`/mine-jobber/${job.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tilbake til jobb
      </Link>

      <h1 className="text-2xl font-bold">Rediger jobb</h1>

      {/* Bids banner */}
      {hasBids && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              Denne jobben har mottatt bud
            </p>
            <p className="text-sm text-amber-700 mt-0.5">
              Kun beskrivelse og bilder kan endres.
            </p>
          </div>
        </div>
      )}

      {/* 1. Kategorier */}
      <Card className="p-0">
        <CardContent className="p-5 space-y-4">
          <h2 className="text-lg font-semibold">Kategorier</h2>

          {hasBids ? (
            <div className="flex flex-wrap gap-2">
              {selectedCategoryIds.map((id) => {
                const cat = categories.find((c) => c.id === id);
                if (!cat) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-primary/20 px-3 py-1 text-xs font-medium text-primary"
                  >
                    <CategoryIcon
                      slug={cat.slug}
                      name={cat.name}
                      size={16}
                      className="h-4 w-4"
                    />
                    {cat.name}
                  </span>
                );
              })}
              <p className="w-full text-xs text-muted-foreground mt-1">
                Kategorier kan ikke endres etter at bud er mottatt.
              </p>
            </div>
          ) : (
            <>
              {/* Search */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="S\u00f8k etter tjeneste..."
                  className="pl-9 pr-9"
                />
                {categorySearch && (
                  <button
                    onClick={() => setCategorySearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              {/* Selected pills */}
              {selectedCategoryIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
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
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 cursor-pointer"
                      >
                        {cat.name}
                        <X className="size-3" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Expandable groups */}
              <div className="space-y-2">
                {filteredGroups.map((group) => {
                  const isExpanded = visibleGroups.has(group.title);
                  const selectedCount = selectedCountInGroup(group);
                  return (
                    <div
                      key={group.title}
                      className="overflow-hidden rounded-xl border border-sand-200 bg-white transition-shadow hover:shadow-sm"
                    >
                      <button
                        onClick={() => toggleGroup(group.title)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-sand-50 cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-foreground">
                            {group.title}
                          </span>
                          {selectedCount > 0 && (
                            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                              {selectedCount}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {group.items.length}
                          </span>
                          <ChevronDown
                            className={`size-4 text-muted-foreground transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-sand-200 bg-sand-50/50 px-3 py-3">
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {group.items.map((cat) => {
                              const catId = slugToId.get(cat.slug);
                              const isSelected =
                                !!catId &&
                                selectedCategoryIds.includes(catId);
                              return (
                                <button
                                  key={cat.slug}
                                  onClick={() => toggleCategory(cat.slug)}
                                  className={`group flex items-center gap-2.5 rounded-lg border-2 p-2.5 text-left transition-all cursor-pointer ${
                                    isSelected
                                      ? "border-primary bg-teal-50 shadow-sm"
                                      : "border-transparent bg-white hover:border-sand-200 hover:shadow-sm"
                                  }`}
                                >
                                  <CategoryIcon
                                    slug={cat.slug}
                                    name={cat.name}
                                    size={32}
                                    className="shrink-0"
                                  />
                                  <span
                                    className={`text-xs font-medium leading-tight ${
                                      isSelected
                                        ? "text-primary"
                                        : "text-foreground"
                                    }`}
                                  >
                                    {cat.name}
                                  </span>
                                  {isSelected && (
                                    <Check className="ml-auto size-3.5 shrink-0 text-primary" />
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
                <p className="text-center text-sm text-muted-foreground">
                  Ingen tjenester matcher &ldquo;{categorySearch}&rdquo;
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                {selectedCategoryIds.length === 0
                  ? "Velg minst 1 tjeneste"
                  : `${selectedCategoryIds.length} tjeneste(r) valgt`}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* 2. Detaljer */}
      <Card className="p-0">
        <CardContent className="p-5 space-y-5">
          <h2 className="text-lg font-semibold">Detaljer</h2>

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
              disabled={hasBids}
            />
            <p className="text-xs text-muted-foreground">
              {title.length}/100
              {hasBids && " — Kan ikke endres etter mottatt bud"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Beskrivelse <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Hva trenger du hjelp med? Jo mer detaljer, desto bedre anbud f\u00e5r du."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              className="min-h-36"
            />
            <p className="text-xs text-muted-foreground">
              {description.length}/2000
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3. Sted */}
      <Card className="p-0">
        <CardContent className="p-5 space-y-5">
          <h2 className="text-lg font-semibold">Sted</h2>

          <PostalCodeInput
            postalCode={postalCode}
            cityName={city}
            onPostalCodeChange={(pc, cn) => {
              setPostalCode(pc);
              setCity(cn);
            }}
            disabled={hasBids}
          />

          <div className="space-y-2">
            <Label htmlFor="address">Adresse (valgfritt)</Label>
            <Input
              id="address"
              placeholder="F.eks. Storgata 1"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={hasBids}
            />
          </div>

          {hasBids && (
            <p className="text-xs text-muted-foreground">
              Sted kan ikke endres etter mottatt bud.
            </p>
          )}
        </CardContent>
      </Card>

      {/* 4. Budsjett og frist */}
      <Card className="p-0">
        <CardContent className="p-5 space-y-5">
          <h2 className="text-lg font-semibold">Budsjett og frist</h2>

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
                disabled={hasBids}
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
                disabled={hasBids}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline">\u00d8nsket frist (valgfritt)</Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              disabled={hasBids}
            />
          </div>

          {hasBids && (
            <p className="text-xs text-muted-foreground">
              Budsjett og frist kan ikke endres etter mottatt bud.
            </p>
          )}
        </CardContent>
      </Card>

      {/* 5. Bilder */}
      <Card className="p-0">
        <CardContent className="p-5 space-y-4">
          <h2 className="text-lg font-semibold">Bilder</h2>

          {/* Existing images */}
          {existingImages.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Eksisterende bilder</p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {existingImages.map((img, index) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-sand-200 bg-sand-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${supabaseUrl}/storage/v1/object/public/job-images/${img.storage_path}`}
                      alt={`Bilde ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-xs"
                      onClick={() => handleRemoveExistingImage(img.id)}
                      disabled={isPending}
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                      aria-label={`Fjern bilde ${index + 1}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload new images */}
          {totalImageCount < maxImages && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">Legg til nye bilder</p>
              <ImageUploadZone
                images={newImages}
                onImagesChange={setNewImages}
                maxImages={maxImages - existingImages.length}
              />
            </div>
          )}

          {totalImageCount >= maxImages && (
            <p className="text-xs text-muted-foreground">
              Maks {maxImages} bilder. Slett eksisterende bilder for \u00e5 legge til nye.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="lg" asChild>
          <Link href={`/mine-jobber/${job.id}`}>Avbryt</Link>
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
              Lagrer...
            </>
          ) : (
            "Lagre endringer"
          )}
        </Button>
      </div>
    </div>
  );
}
