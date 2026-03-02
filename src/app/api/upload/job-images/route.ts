import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Ikke autentisert" }, { status: 401 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Ikke autentisert" }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files") as File[];

  if (files.length === 0) {
    return NextResponse.json(
      { error: "Ingen filer lastet opp" },
      { status: 400 }
    );
  }

  if (files.length > MAX_FILES) {
    return NextResponse.json(
      { error: `Maks ${MAX_FILES} filer per opplasting` },
      { status: 400 }
    );
  }

  // Validate all files before uploading
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Filen "${file.name}" er for stor. Maks 5MB per fil.` },
        { status: 400 }
      );
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Filen "${file.name}" har ugyldig format. Kun JPEG, PNG og WebP er tillatt.`,
        },
        { status: 400 }
      );
    }
  }

  const paths: string[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 10);
    const storagePath = `${user.id}/${timestamp}-${random}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("job-images")
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      // Clean up already-uploaded files
      if (paths.length > 0) {
        await supabase.storage.from("job-images").remove(paths);
      }
      return NextResponse.json(
        { error: `Kunne ikke laste opp "${file.name}". Prøv igjen.` },
        { status: 500 }
      );
    }

    paths.push(storagePath);
  }

  return NextResponse.json({ paths });
}
