"use client";

import { useState, useRef } from "react";
import { Camera, Loader2 } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { updateAvatar } from "@/lib/actions/profile";
import { toast } from "sonner";

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  userId: string;
  fullName?: string | null;
}

export function AvatarUpload({
  currentAvatarUrl,
  userId,
  fullName,
}: AvatarUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayUrl = previewUrl || currentAvatarUrl;
  const initials = fullName
    ? fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate MIME type against whitelist
    const ALLOWED_MIME: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    };
    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      toast.error("Kun JPEG, PNG, WebP og GIF er tillatt.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Bildet kan ikke være større enn 5MB.");
      return;
    }

    // Show preview immediately
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsUploading(true);

    try {
      const path = `${userId}/avatar.${ext}`;

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });

      if (uploadError) {
        console.error("Avatar upload error:", uploadError);
        toast.error("Kunne ikke laste opp bildet. Prøv igjen.");
        setPreviewUrl(null);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      // Add cache-buster to avoid stale CDN
      const freshUrl = `${publicUrl}?t=${Date.now()}`;

      const result = await updateAvatar(freshUrl);
      if (result.error) {
        toast.error(result.error);
        setPreviewUrl(null);
        return;
      }

      setPreviewUrl(freshUrl);
      toast.success("Profilbilde oppdatert!");
    } catch {
      toast.error("Noe gikk galt. Prøv igjen.");
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
      URL.revokeObjectURL(objectUrl);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="group relative cursor-pointer disabled:cursor-not-allowed"
      >
        <Avatar className="size-24">
          {displayUrl ? (
            <AvatarImage src={displayUrl} alt={fullName || "Profilbilde"} />
          ) : null}
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>

        {/* Overlay */}
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 transition-colors group-hover:bg-black/40">
          {isUploading ? (
            <Loader2 className="size-6 animate-spin text-white" />
          ) : (
            <Camera className="size-6 text-white opacity-0 transition-opacity group-hover:opacity-100" />
          )}
        </div>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground">
        Klikk for å laste opp
      </p>
    </div>
  );
}
