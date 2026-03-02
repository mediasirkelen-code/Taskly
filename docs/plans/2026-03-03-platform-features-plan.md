# Platform Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the complete job creation flow, file upload system, messaging with Supabase Realtime, and bid UX improvements for the Taskly handyman marketplace.

**Architecture:** Server actions for all business logic (matching existing `bids.ts`, `bookmarks.ts`, `auth.ts` patterns). API routes only for file uploads (multipart form data). Supabase Realtime for live messaging. All Norwegian UI text.

**Tech Stack:** Next.js 16 App Router, Supabase (Postgres + Storage + Realtime), Zod validation, shadcn/ui components, Tailwind CSS, Sonner toasts.

---

## Task 1: Add Validation Schemas

**Files:**
- Modify: `src/lib/validations.ts:47` (append after reviewSchema)

**Step 1: Add messageSchema**

Add to the bottom of `src/lib/validations.ts` (before the type exports block starting at line 49):

```typescript
export const messageSchema = z.object({
  content: z.string().min(1, "Melding kan ikke være tom").max(2000, "Melding kan ikke være lengre enn 2000 tegn"),
});

export type MessageInput = z.infer<typeof messageSchema>;
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds with no type errors.

**Step 3: Commit**

```bash
git add src/lib/validations.ts
git commit -m "feat: add messageSchema validation"
```

---

## Task 2: Job Creation Server Action

**Files:**
- Modify: `src/lib/actions/jobs.ts` (add `createJob` and `deleteJobImage` after existing `getFilteredJobs`)

**Step 1: Add createJob action**

Append to `src/lib/actions/jobs.ts` after the `getFilteredJobs` function:

```typescript
export async function createJob(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate input
  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    category_id: formData.get("category_id"),
    city: formData.get("city"),
    postal_code: formData.get("postal_code"),
    address: formData.get("address") || undefined,
    budget_min: formData.get("budget_min") || undefined,
    budget_max: formData.get("budget_max") || undefined,
    deadline: formData.get("deadline") || undefined,
  };

  const result = jobSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Insert job as open
  const { data: job, error } = await supabase
    .from("jobs")
    .insert({
      consumer_id: user.id,
      category_id: result.data.category_id,
      title: result.data.title,
      description: result.data.description,
      city: result.data.city,
      postal_code: result.data.postal_code,
      address: result.data.address ?? null,
      budget_min: result.data.budget_min ?? null,
      budget_max: result.data.budget_max ?? null,
      deadline: result.data.deadline ?? null,
      status: "open",
    })
    .select("id")
    .single();

  if (error) {
    console.error("createJob error:", error);
    return { error: "Kunne ikke opprette jobb. Prøv igjen." };
  }

  // Link uploaded images to the job
  const imagePaths = formData.getAll("image_paths") as string[];
  if (imagePaths.length > 0) {
    const imageRows = imagePaths.map((path, i) => ({
      job_id: job.id,
      storage_path: path,
      sort_order: i,
    }));
    await supabase.from("job_images").insert(imageRows);
  }

  revalidatePath("/finn-jobber");
  revalidatePath("/dashboard");
  return { success: true, jobId: job.id };
}

export async function deleteJobImage(imageId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Fetch image to get storage path and verify ownership
  const { data: image } = await supabase
    .from("job_images")
    .select("id, storage_path, jobs!inner(consumer_id)")
    .eq("id", imageId)
    .single();

  if (!image) return { error: "Bilde ikke funnet" };

  const jobs = image.jobs as unknown as { consumer_id: string };
  if (jobs.consumer_id !== user.id) {
    return { error: "Ingen tilgang" };
  }

  // Delete from storage
  await supabase.storage.from("job-images").remove([image.storage_path]);

  // Delete record
  const { error } = await supabase
    .from("job_images")
    .delete()
    .eq("id", imageId);

  if (error) return { error: "Kunne ikke slette bilde" };

  return { success: true };
}
```

Also add the import at the top of the file (after the existing imports):

```typescript
import { jobSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/lib/actions/jobs.ts
git commit -m "feat: add createJob and deleteJobImage server actions"
```

---

## Task 3: File Upload API Route

**Files:**
- Create: `src/app/api/upload/job-images/route.ts`

**Step 1: Create the upload route**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_FILES = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files") as File[];

  if (files.length === 0) {
    return NextResponse.json({ error: "Ingen filer valgt" }, { status: 400 });
  }

  if (files.length > MAX_FILES) {
    return NextResponse.json(
      { error: `Maks ${MAX_FILES} bilder tillatt` },
      { status: 400 }
    );
  }

  const uploadedPaths: string[] = [];

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Ugyldig filtype: ${file.type}. Bruk JPEG, PNG eller WebP.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: `Filen "${file.name}" er for stor. Maks 5MB.` },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop() ?? "jpg";
    const storagePath = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("job-images")
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error("Upload error:", error);
      return NextResponse.json(
        { error: "Kunne ikke laste opp bilde" },
        { status: 500 }
      );
    }

    uploadedPaths.push(storagePath);
  }

  return NextResponse.json({ paths: uploadedPaths });
}
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds, new route `/api/upload/job-images` appears.

**Step 3: Commit**

```bash
git add src/app/api/upload/job-images/route.ts
git commit -m "feat: add file upload API route for job images"
```

---

## Task 4: Image Upload Zone Component

**Files:**
- Create: `src/components/jobs/image-upload-zone.tsx`

**Step 1: Create the component**

```typescript
"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type UploadedImage = {
  storagePath: string;
  previewUrl: string;
};

export function ImageUploadZone({
  images,
  onImagesChange,
  maxImages = 5,
}: {
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (images.length + fileArray.length > maxImages) {
        toast.error(`Maks ${maxImages} bilder tillatt`);
        return;
      }

      setIsUploading(true);
      const formData = new FormData();
      fileArray.forEach((f) => formData.append("files", f));

      try {
        const res = await fetch("/api/upload/job-images", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Opplasting feilet");
          return;
        }

        const newImages: UploadedImage[] = (data.paths as string[]).map(
          (path) => ({
            storagePath: path,
            previewUrl: `${supabaseUrl}/storage/v1/object/public/job-images/${path}`,
          })
        );

        onImagesChange([...images, ...newImages]);
      } catch {
        toast.error("Noe gikk galt med opplastingen");
      } finally {
        setIsUploading(false);
      }
    },
    [images, maxImages, onImagesChange, supabaseUrl]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files);
      }
    },
    [uploadFiles]
  );

  const handleRemove = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onImagesChange(updated);
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50"
        )}
      >
        {isUploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        ) : (
          <Upload className="h-8 w-8 text-muted-foreground" />
        )}
        <div>
          <p className="text-sm font-medium">
            {isUploading ? "Laster opp..." : "Dra bilder hit eller klikk for å velge"}
          </p>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG eller WebP. Maks 5MB per bilde.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((img, i) => (
            <div
              key={img.storagePath}
              className="group relative aspect-square overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={img.previewUrl}
                alt={`Bilde ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 33vw, 20vw"
              />
              <Button
                variant="destructive"
                size="icon-xs"
                className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(i);
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {images.length}/{maxImages} bilder
      </p>
    </div>
  );
}
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/components/jobs/image-upload-zone.tsx
git commit -m "feat: add drag-and-drop image upload zone component"
```

---

## Task 5: Refactor Step 1 (Category Selection) to Fetch from DB

**Files:**
- Modify: `src/app/opprett-jobb/page.tsx` (full rewrite — split into server wrapper + client component)

**Step 1: Create the server wrapper page**

Rewrite `src/app/opprett-jobb/page.tsx` to be a server component that fetches categories and renders a client component:

```typescript
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { OpprettJobbClient } from "./client";

export const metadata = {
  title: "Legg ut jobb — Taskly",
};

export default async function OpprettJobbPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/logg-inn");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch categories from DB
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug, icon")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <OpprettJobbClient
      categories={(categories ?? []).map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
      }))}
    />
  );
}
```

**Step 2: Create client component**

Create `src/app/opprett-jobb/client.tsx`:

```typescript
"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploadZone, type UploadedImage } from "@/components/jobs/image-upload-zone";
import { createJob } from "@/lib/actions/jobs";
import { toast } from "sonner";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
};

const tips = [
  "Vær tydelig med hva du trenger hjelp til.",
  "Ta gjerne med omtrentlig budsjett og tidsplan.",
  "Legg ved bilder som viser oppdraget.",
];

const stepLabels = ["Velg kategori", "Beskriv jobben", "Se over"];

export function OpprettJobbClient({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [deadline, setDeadline] = useState("");
  const [images, setImages] = useState<UploadedImage[]>([]);

  const handleSubmit = () => {
    setError(null);
    const formData = new FormData();
    formData.set("title", title);
    formData.set("description", description);
    formData.set("category_id", selectedCategory!.id);
    formData.set("city", city);
    formData.set("postal_code", postalCode);
    if (address) formData.set("address", address);
    if (budgetMin) formData.set("budget_min", budgetMin);
    if (budgetMax) formData.set("budget_max", budgetMax);
    if (deadline) formData.set("deadline", deadline);
    images.forEach((img) => formData.append("image_paths", img.storagePath));

    startTransition(async () => {
      const result = await createJob(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Jobb opprettet!", {
        description: "Oppdraget er nå synlig for håndverkere.",
      });
      router.push(`/finn-jobber/${result.jobId}`);
    });
  };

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

      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
        Legg ut en jobb
      </h1>

      {/* Step indicator */}
      <div className="mt-8 mb-10">
        <div className="flex items-center">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    index + 1 <= step
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-sand-200 text-muted-foreground"
                  }`}
                >
                  {index + 1 < step ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={`text-sm font-medium ${
                    index + 1 <= step ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {label}
                </span>
              </div>
              {index < stepLabels.length - 1 && (
                <div className="mx-4 h-px w-12 bg-sand-200 sm:w-20" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          {/* Step 1: Category selection */}
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {categories.map((cat) => {
                  const isSelected = selectedCategory?.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      className={`group flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all cursor-pointer ${
                        isSelected
                          ? "border-primary bg-teal-50 shadow-sm"
                          : "border-sand-200 bg-white hover:border-primary/30 hover:shadow-sm"
                      }`}
                    >
                      {cat.icon && (
                        <Image
                          src={cat.icon}
                          alt={cat.name}
                          width={96}
                          height={96}
                          className="h-24 w-24"
                        />
                      )}
                      <span
                        className={`text-sm font-medium ${
                          isSelected
                            ? "text-primary"
                            : "text-foreground group-hover:text-primary"
                        } transition-colors`}
                      >
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-8">
                <Button
                  variant="cta"
                  size="lg"
                  disabled={!selectedCategory}
                  onClick={() => setStep(2)}
                >
                  Gå videre
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Job details form */}
          {step === 2 && (
            <div className="space-y-6 max-w-xl">
              <div>
                <Label htmlFor="title">Tittel *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="F.eks. Male stue og gang"
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="description">Beskrivelse *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Beskriv oppdraget i detalj..."
                  rows={5}
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">By *</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Oslo"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="postal_code">Postnummer *</Label>
                  <Input
                    id="postal_code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="0150"
                    maxLength={4}
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Adresse (valgfritt)</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Storgata 1"
                  className="mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="budget_min">Budsjett fra (kr)</Label>
                  <Input
                    id="budget_min"
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="5000"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="budget_max">Budsjett til (kr)</Label>
                  <Input
                    id="budget_max"
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="15000"
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="deadline">Frist (valgfritt)</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label>Bilder (valgfritt)</Label>
                <div className="mt-1.5">
                  <ImageUploadZone
                    images={images}
                    onImagesChange={setImages}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Tilbake
                </Button>
                <Button
                  variant="cta"
                  disabled={!title || !description || !city || !postalCode}
                  onClick={() => setStep(3)}
                >
                  Se over
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review and submit */}
          {step === 3 && (
            <div className="space-y-6 max-w-xl">
              <div className="rounded-xl border p-5 space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground">Kategori</p>
                  <p className="font-medium">{selectedCategory?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tittel</p>
                  <p className="font-medium">{title}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Beskrivelse</p>
                  <p className="text-sm whitespace-pre-wrap">{description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Sted</p>
                    <p className="text-sm">{city}, {postalCode}</p>
                  </div>
                  {(budgetMin || budgetMax) && (
                    <div>
                      <p className="text-xs text-muted-foreground">Budsjett</p>
                      <p className="text-sm">
                        {budgetMin && budgetMax
                          ? `${Number(budgetMin).toLocaleString("nb-NO")}–${Number(budgetMax).toLocaleString("nb-NO")} kr`
                          : budgetMax
                            ? `Inntil ${Number(budgetMax).toLocaleString("nb-NO")} kr`
                            : `Fra ${Number(budgetMin).toLocaleString("nb-NO")} kr`}
                      </p>
                    </div>
                  )}
                </div>
                {deadline && (
                  <div>
                    <p className="text-xs text-muted-foreground">Frist</p>
                    <p className="text-sm">
                      {new Date(deadline).toLocaleDateString("nb-NO", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                )}
                {images.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">
                      Bilder ({images.length})
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {images.map((img, i) => (
                        <div
                          key={img.storagePath}
                          className="relative aspect-square overflow-hidden rounded-lg bg-muted"
                        >
                          <Image
                            src={img.previewUrl}
                            alt={`Bilde ${i + 1}`}
                            fill
                            className="object-cover"
                            sizes="25vw"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Rediger
                </Button>
                <Button
                  variant="cta"
                  onClick={handleSubmit}
                  disabled={isPending}
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Publiser jobb
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Tips sidebar */}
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
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/app/opprett-jobb/page.tsx src/app/opprett-jobb/client.tsx
git commit -m "feat: complete 3-step job creation flow with DB categories"
```

---

## Task 6: Messaging Server Actions

**Files:**
- Create: `src/lib/actions/messages.ts`

**Step 1: Create server actions**

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { messageSchema } from "@/lib/validations";

export async function sendMessage(conversationId: string, content: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate
  const result = messageSchema.safeParse({ content });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Verify user is a participant in this conversation
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, consumer_id, business_id, businesses!inner(profile_id)")
    .eq("id", conversationId)
    .single();

  if (!conversation) return { error: "Samtale ikke funnet" };

  const businesses = conversation.businesses as unknown as { profile_id: string };
  const isConsumer = conversation.consumer_id === user.id;
  const isBusiness = businesses.profile_id === user.id;

  if (!isConsumer && !isBusiness) {
    return { error: "Ingen tilgang til denne samtalen" };
  }

  // Insert message
  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    content: result.data.content,
  });

  if (error) {
    console.error("sendMessage error:", error);
    return { error: "Kunne ikke sende melding" };
  }

  revalidatePath("/meldinger");
  return { success: true };
}

export async function getConversations() {
  const supabase = await createClient();
  if (!supabase) return { conversations: [] };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { conversations: [] };

  // Get business_id for this user (if business)
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  // Fetch conversations where user is consumer OR business owner
  let query = supabase
    .from("conversations")
    .select(
      `
      id, last_message_at, created_at,
      jobs(id, title),
      profiles!conversations_consumer_id_fkey(full_name, avatar_url),
      businesses!inner(id, company_name, profiles(avatar_url))
    `
    )
    .order("last_message_at", { ascending: false, nullsFirst: false });

  if (business) {
    query = query.eq("business_id", business.id);
  } else {
    query = query.eq("consumer_id", user.id);
  }

  const { data: conversations } = await query;

  if (!conversations) return { conversations: [] };

  // Fetch last message and unread count for each conversation
  const enriched = await Promise.all(
    (conversations as Array<{
      id: string;
      last_message_at: string | null;
      created_at: string;
      jobs: unknown;
      profiles: unknown;
      businesses: unknown;
    }>).map(async (conv) => {
      // Last message
      const { data: lastMsg } = await supabase
        .from("messages")
        .select("content, sender_id, created_at")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      // Unread count
      const { count: unreadCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", conv.id)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      const jobs = conv.jobs as unknown as { id: string; title: string };
      const consumer = conv.profiles as unknown as {
        full_name: string | null;
        avatar_url: string | null;
      };
      const biz = conv.businesses as unknown as {
        id: string;
        company_name: string;
        profiles: { avatar_url: string | null };
      };

      // Show the "other party" info
      const isBizUser = !!business;
      const otherName = isBizUser
        ? (consumer?.full_name ?? "Anonym bruker")
        : biz.company_name;
      const otherAvatar = isBizUser
        ? consumer?.avatar_url
        : biz.profiles?.avatar_url;

      return {
        id: conv.id,
        jobTitle: jobs?.title ?? "Ukjent oppdrag",
        jobId: jobs?.id,
        otherName,
        otherAvatar: otherAvatar ?? null,
        lastMessage: lastMsg?.content ?? null,
        lastMessageAt: conv.last_message_at ?? conv.created_at,
        unreadCount: unreadCount ?? 0,
      };
    })
  );

  return { conversations: enriched };
}

export async function markAsRead(conversationId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Mark all messages from the other party as read
  const { error } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("conversation_id", conversationId)
    .eq("is_read", false)
    .neq("sender_id", user.id);

  if (error) {
    console.error("markAsRead error:", error);
    return { error: "Kunne ikke merke meldinger som lest" };
  }

  revalidatePath("/meldinger");
  return { success: true };
}
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/lib/actions/messages.ts
git commit -m "feat: add messaging server actions (send, list, markAsRead)"
```

---

## Task 7: Auto-Create Conversation on Bid Submit

**Files:**
- Modify: `src/lib/actions/bids.ts:57-74` (after bid insert, before revalidatePath)

**Step 1: Add conversation creation after successful bid insert**

In `src/lib/actions/bids.ts`, after the successful bid insert (line 64, after the `if (error)` block) and before the `revalidatePath` calls, add:

```typescript
  // Auto-create conversation if one doesn't exist
  const { data: job } = await supabase
    .from("jobs")
    .select("consumer_id")
    .eq("id", jobId)
    .single();

  if (job) {
    const { data: existingConversation } = await supabase
      .from("conversations")
      .select("id")
      .eq("job_id", jobId)
      .eq("consumer_id", job.consumer_id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (!existingConversation) {
      await supabase.from("conversations").insert({
        job_id: jobId,
        consumer_id: job.consumer_id,
        business_id: business.id,
      });
    }
  }
```

Note: The `job` variable already exists earlier in the function (for status check) but only selects `id, status`. You need to either:
- Rename this new query variable, OR
- Add `consumer_id` to the earlier select

The simplest approach: modify the existing job status check query at line 26-30 to also select `consumer_id`:

Change from:
```typescript
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status")
    .eq("id", jobId)
    .single();
```

To:
```typescript
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status, consumer_id")
    .eq("id", jobId)
    .single();
```

Then after the bid insert success block, add (before `revalidatePath`):

```typescript
  // Auto-create conversation if one doesn't exist for this job+business pair
  const { data: existingConversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_id", jobId)
    .eq("consumer_id", job!.consumer_id)
    .eq("business_id", business.id)
    .maybeSingle();

  if (!existingConversation) {
    await supabase.from("conversations").insert({
      job_id: jobId,
      consumer_id: job!.consumer_id,
      business_id: business.id,
    });
  }
```

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/lib/actions/bids.ts
git commit -m "feat: auto-create conversation when business submits bid"
```

---

## Task 8: Messaging Pages — Conversation List

**Files:**
- Create: `src/app/(dashboard)/meldinger/page.tsx`
- Create: `src/components/messaging/conversation-list.tsx`

**Step 1: Create ConversationList component**

`src/components/messaging/conversation-list.tsx`:

```typescript
"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ConversationItem = {
  id: string;
  jobTitle: string;
  jobId: string | null;
  otherName: string;
  otherAvatar: string | null;
  lastMessage: string | null;
  lastMessageAt: string;
  unreadCount: number;
};

function formatTimeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Nå";
  if (diffMins < 60) return `${diffMins}m`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}t`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString("nb-NO", { day: "numeric", month: "short" });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ConversationList({
  conversations,
  activeId,
}: {
  conversations: ConversationItem[];
  activeId?: string;
}) {
  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Ingen samtaler ennå
      </div>
    );
  }

  return (
    <div className="divide-y">
      {conversations.map((conv) => (
        <Link
          key={conv.id}
          href={`/meldinger/${conv.id}`}
          className={cn(
            "flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors",
            activeId === conv.id && "bg-muted/50"
          )}
        >
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarImage src={conv.otherAvatar ?? undefined} />
            <AvatarFallback>{getInitials(conv.otherName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p
                className={cn(
                  "truncate text-sm",
                  conv.unreadCount > 0 ? "font-semibold" : "font-medium"
                )}
              >
                {conv.otherName}
              </p>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatTimeAgo(conv.lastMessageAt)}
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {conv.jobTitle}
            </p>
            {conv.lastMessage && (
              <p
                className={cn(
                  "mt-0.5 truncate text-sm",
                  conv.unreadCount > 0
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {conv.lastMessage}
              </p>
            )}
          </div>
          {conv.unreadCount > 0 && (
            <Badge className="shrink-0 rounded-full px-1.5 text-xs">
              {conv.unreadCount}
            </Badge>
          )}
        </Link>
      ))}
    </div>
  );
}
```

**Step 2: Create the meldinger page**

`src/app/(dashboard)/meldinger/page.tsx`:

```typescript
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getConversations } from "@/lib/actions/messages";
import {
  ConversationList,
  type ConversationItem,
} from "@/components/messaging/conversation-list";
import { MessageSquare } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Meldinger — Taskly",
};

export default async function MeldingerPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { conversations } = await getConversations();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meldinger</h1>
        <p className="text-sm text-muted-foreground">
          Samtaler med kunder
        </p>
      </div>

      {conversations.length > 0 ? (
        <div className="rounded-xl border overflow-hidden">
          <ConversationList
            conversations={conversations as ConversationItem[]}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">Ingen meldinger</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Samtaler opprettes automatisk når du sender anbud på oppdrag.
          </p>
          <Link
            href="/finn-jobber"
            className="mt-4 inline-flex items-center text-sm text-primary hover:underline"
          >
            Finn oppdrag
          </Link>
        </div>
      )}
    </div>
  );
}
```

**Step 3: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds, `/meldinger` route appears.

**Step 4: Commit**

```bash
git add src/components/messaging/conversation-list.tsx src/app/\(dashboard\)/meldinger/page.tsx
git commit -m "feat: add conversation list page at /meldinger"
```

---

## Task 9: Messaging Pages — Message Thread with Realtime

**Files:**
- Create: `src/components/messaging/message-thread.tsx`
- Create: `src/components/messaging/message-input.tsx`
- Create: `src/app/(dashboard)/meldinger/[id]/page.tsx`

**Step 1: Create MessageInput component**

`src/components/messaging/message-input.tsx`:

```typescript
"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { sendMessage } from "@/lib/actions/messages";
import { toast } from "sonner";

export function MessageInput({
  conversationId,
}: {
  conversationId: string;
}) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSend = () => {
    if (!content.trim()) return;

    const messageContent = content;
    setContent("");

    startTransition(async () => {
      const result = await sendMessage(conversationId, messageContent);
      if (result.error) {
        setContent(messageContent);
        toast.error(result.error);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex gap-2 border-t p-4">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Skriv en melding..."
        rows={1}
        className="min-h-[40px] max-h-[120px] resize-none"
      />
      <Button
        size="icon"
        onClick={handleSend}
        disabled={isPending || !content.trim()}
        className="shrink-0"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
```

**Step 2: Create MessageThread component with Realtime**

`src/components/messaging/message-thread.tsx`:

```typescript
"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { markAsRead } from "@/lib/actions/messages";

export type Message = {
  id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("nb-NO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "I dag";
  if (date.toDateString() === yesterday.toDateString()) return "I går";
  return date.toLocaleDateString("nb-NO", {
    day: "numeric",
    month: "long",
  });
}

export function MessageThread({
  conversationId,
  initialMessages,
  currentUserId,
  otherName,
  otherAvatar,
}: {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  otherName: string;
  otherAvatar: string | null;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark as read on mount
  useEffect(() => {
    markAsRead(conversationId);
  }, [conversationId]);

  // Subscribe to realtime messages
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => {
            // Avoid duplicates
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          // Mark as read if from other party
          if (newMsg.sender_id !== currentUserId) {
            markAsRead(conversationId);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, currentUserId]);

  // Group messages by date
  const grouped: { date: string; messages: Message[] }[] = [];
  let lastDate = "";
  for (const msg of messages) {
    const dateStr = new Date(msg.created_at).toDateString();
    if (dateStr !== lastDate) {
      grouped.push({ date: dateStr, messages: [msg] });
      lastDate = dateStr;
    } else {
      grouped[grouped.length - 1].messages.push(msg);
    }
  }

  const otherInitials = otherName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {grouped.map((group) => (
        <div key={group.date}>
          <div className="flex items-center gap-2 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">
              {formatDate(group.messages[0].created_at)}
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>
          <div className="space-y-3">
            {group.messages.map((msg) => {
              const isOwn = msg.sender_id === currentUserId;
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-2",
                    isOwn ? "justify-end" : "justify-start"
                  )}
                >
                  {!isOwn && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarImage src={otherAvatar ?? undefined} />
                      <AvatarFallback className="text-xs">
                        {otherInitials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-2xl px-4 py-2",
                      isOwn
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p
                      className={cn(
                        "mt-1 text-[10px]",
                        isOwn
                          ? "text-primary-foreground/60"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
```

**Step 3: Create the message thread page**

`src/app/(dashboard)/meldinger/[id]/page.tsx`:

```typescript
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createDashboardClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageThread, type Message } from "@/components/messaging/message-thread";
import { MessageInput } from "@/components/messaging/message-input";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return { title: "Samtale — Taskly" };
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch conversation with participants
  const { data: conversation } = await supabase
    .from("conversations")
    .select(
      `
      id, job_id,
      jobs(title),
      profiles!conversations_consumer_id_fkey(id, full_name, avatar_url),
      businesses!inner(id, company_name, profiles(id, avatar_url))
    `
    )
    .eq("id", id)
    .single();

  if (!conversation) notFound();

  // Determine who the "other party" is
  const consumer = conversation.profiles as unknown as {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  const biz = conversation.businesses as unknown as {
    id: string;
    company_name: string;
    profiles: { id: string; avatar_url: string | null };
  };
  const jobs = conversation.jobs as unknown as { title: string };

  const isBizUser = biz.profiles.id === user.id;
  const otherName = isBizUser
    ? (consumer.full_name ?? "Anonym bruker")
    : biz.company_name;
  const otherAvatar = isBizUser
    ? consumer.avatar_url
    : biz.profiles.avatar_url;

  // Fetch messages
  const { data: messages } = await supabase
    .from("messages")
    .select("id, sender_id, content, is_read, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] min-h-[400px]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b pb-4">
        <Link
          href="/meldinger"
          className="text-muted-foreground hover:text-foreground transition-colors lg:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <Avatar className="h-10 w-10">
          <AvatarImage src={otherAvatar ?? undefined} />
          <AvatarFallback>
            {otherName
              .split(" ")
              .map((w) => w[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-semibold truncate">{otherName}</p>
          <p className="text-xs text-muted-foreground truncate">
            {jobs?.title ?? "Ukjent oppdrag"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <MessageThread
        conversationId={id}
        initialMessages={(messages ?? []) as Message[]}
        currentUserId={user.id}
        otherName={otherName}
        otherAvatar={otherAvatar}
      />

      {/* Input */}
      <MessageInput conversationId={id} />
    </div>
  );
}
```

**Step 4: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds, `/meldinger` and `/meldinger/[id]` routes appear.

**Step 5: Commit**

```bash
git add src/components/messaging/message-thread.tsx src/components/messaging/message-input.tsx src/app/\(dashboard\)/meldinger/\[id\]/page.tsx
git commit -m "feat: add message thread page with Supabase Realtime"
```

---

## Task 10: Add Withdraw Button to Mine Anbud

**Files:**
- Modify: `src/app/(dashboard)/mine-anbud/page.tsx:146-152` (after BidStatusBadge, add withdraw button)
- Create: `src/app/(dashboard)/mine-anbud/withdraw-button.tsx` (client component)

**Step 1: Create WithdrawButton client component**

`src/app/(dashboard)/mine-anbud/withdraw-button.tsx`:

```typescript
"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { withdrawBid } from "@/lib/actions/bids";
import { toast } from "sonner";
import { Loader2, Undo2 } from "lucide-react";

export function WithdrawButton({ bidId }: { bidId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleWithdraw = () => {
    startTransition(async () => {
      const result = await withdrawBid(bidId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Anbudet er trukket tilbake");
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleWithdraw}
      disabled={isPending}
      className="text-xs text-muted-foreground"
    >
      {isPending ? (
        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
      ) : (
        <Undo2 className="mr-1 h-3 w-3" />
      )}
      Trekk tilbake
    </Button>
  );
}
```

**Step 2: Add the button to mine-anbud page**

In `src/app/(dashboard)/mine-anbud/page.tsx`, add the import at the top:

```typescript
import { WithdrawButton } from "./withdraw-button";
```

Then after line 151 (`<BidStatusBadge status={bid.status as BidStatus} />`), add the withdraw button for pending bids:

```typescript
                      {bid.status === "pending" && (
                        <WithdrawButton bidId={bid.id} />
                      )}
```

**Step 3: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 4: Commit**

```bash
git add src/app/\(dashboard\)/mine-anbud/withdraw-button.tsx src/app/\(dashboard\)/mine-anbud/page.tsx
git commit -m "feat: add withdraw button for pending bids on mine-anbud"
```

---

## Task 11: Add Meldinger Link to Dashboard Sidebar

**Files:**
- Modify: `src/components/dashboard/dashboard-sidebar.tsx` (add /meldinger nav link)

**Step 1: Check current sidebar and add link**

Check the sidebar component for existing navigation links. Add a "Meldinger" link next to the existing navigation items (Dashboard, Finn jobber, Mine anbud). The link should show an unread message count badge.

Look at the existing nav link pattern in the sidebar and add:

```typescript
<Link
  href="/meldinger"
  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
>
  <MessageSquare className="h-4 w-4" />
  Meldinger
</Link>
```

Import `MessageSquare` from `lucide-react`.

**Step 2: Build to verify**

Run: `npx next build 2>&1 | tail -20`
Expected: Build succeeds.

**Step 3: Commit**

```bash
git add src/components/dashboard/dashboard-sidebar.tsx
git commit -m "feat: add Meldinger link to dashboard sidebar"
```

---

## Task 12: Final Build Verification

**Step 1: Full build**

Run: `npx next build 2>&1 | tail -30`

Expected output should include all routes:
- `/dashboard`
- `/finn-jobber`
- `/finn-jobber/[id]`
- `/finn-jobber/lagrede`
- `/meldinger`
- `/meldinger/[id]`
- `/mine-anbud`
- `/opprett-jobb`
- `/api/upload/job-images`

**Step 2: Verify dev server**

Run: `npx next dev --port 3000`

Test the following flows manually:
1. Navigate to `/opprett-jobb` — categories should load from DB
2. Select a category, fill in step 2, review step 3, submit
3. Navigate to `/meldinger` — should show conversation list
4. Navigate to `/mine-anbud` — pending bids should show withdraw button

**Step 3: Commit all**

```bash
git add -A
git commit -m "feat: complete platform features - job creation, messaging, uploads, bid UX"
```
