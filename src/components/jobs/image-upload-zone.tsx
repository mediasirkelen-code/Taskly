"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type UploadedImage = {
  storagePath: string;
  previewUrl: string;
};

interface ImageUploadZoneProps {
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
  maxImages?: number;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

export function ImageUploadZone({
  images,
  onImagesChange,
  maxImages = 5,
}: ImageUploadZoneProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);

      // Validate count
      const remaining = maxImages - images.length;
      if (remaining <= 0) {
        toast.error(`Du kan laste opp maks ${maxImages} bilder.`);
        return;
      }
      if (fileArray.length > remaining) {
        toast.error(
          `Du kan laste opp ${remaining} bilde${remaining === 1 ? "" : "r"} til.`
        );
        return;
      }

      // Validate types and sizes client-side
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      const maxSize = 5 * 1024 * 1024; // 5MB

      for (const file of fileArray) {
        if (!allowedTypes.includes(file.type)) {
          toast.error(
            `"${file.name}" har ugyldig format. Kun JPEG, PNG og WebP er tillatt.`
          );
          return;
        }
        if (file.size > maxSize) {
          toast.error(`"${file.name}" er for stor. Maks 5MB per fil.`);
          return;
        }
      }

      setIsUploading(true);

      try {
        const formData = new FormData();
        for (const file of fileArray) {
          formData.append("files", file);
        }

        const res = await fetch("/api/upload/job-images", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          toast.error(data.error || "Kunne ikke laste opp bildene.");
          return;
        }

        const newImages: UploadedImage[] = (data.paths as string[]).map(
          (storagePath) => ({
            storagePath,
            previewUrl: `${supabaseUrl}/storage/v1/object/public/job-images/${storagePath}`,
          })
        );

        onImagesChange([...images, ...newImages]);
      } catch {
        toast.error("Noe gikk galt under opplasting. Prøv igjen.");
      } finally {
        setIsUploading(false);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [images, maxImages, onImagesChange]
  );

  const handleRemove = useCallback(
    (index: number) => {
      const updated = images.filter((_, i) => i !== index);
      onImagesChange(updated);
    },
    [images, onImagesChange]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFiles(e.target.files);
      }
    },
    [handleFiles]
  );

  const canUploadMore = images.length < maxImages;

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      {canUploadMore && (
        <div
          role="button"
          tabIndex={0}
          onClick={handleClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleClick();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer",
            isDragging
              ? "border-primary bg-teal-50"
              : "border-sand-200 bg-sand-50 hover:border-primary/40 hover:bg-teal-50/50",
            isUploading && "pointer-events-none opacity-60"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleInputChange}
            className="hidden"
          />

          {isUploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Laster opp...</p>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Dra og slipp bilder her
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  eller klikk for å velge filer (JPEG, PNG, WebP, maks 5MB)
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Count indicator */}
      <p className="text-xs text-muted-foreground">
        {images.length}/{maxImages} bilder
      </p>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((img, index) => (
            <div
              key={img.storagePath}
              className="group relative aspect-square overflow-hidden rounded-lg border border-sand-200 bg-sand-50"
            >
              <Image
                src={img.previewUrl}
                alt={`Bilde ${index + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 33vw, 20vw"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon-xs"
                onClick={() => handleRemove(index)}
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                aria-label={`Fjern bilde ${index + 1}`}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}

          {/* Placeholder slots */}
          {canUploadMore &&
            Array.from({ length: maxImages - images.length }).map((_, i) => (
              <div
                key={`placeholder-${i}`}
                className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-sand-200 bg-sand-50/50"
              >
                <ImageIcon className="h-5 w-5 text-sand-200" />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
