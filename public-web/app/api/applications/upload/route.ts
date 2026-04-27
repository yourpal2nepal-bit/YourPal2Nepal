import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const BUCKET = "application-uploads";

function normalizeExtension(file: File) {
  const byName = file.name.split(".").pop()?.toLowerCase();
  if (byName && ["jpg", "jpeg", "png", "webp"].includes(byName)) {
    return byName === "jpeg" ? "jpg" : byName;
  }

  const byType = file.type.toLowerCase();
  if (byType.includes("png")) return "png";
  if (byType.includes("webp")) return "webp";
  return "jpg";
}

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { message: "Upload is unavailable right now. Missing SUPABASE_SERVICE_ROLE_KEY." },
      { status: 500 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") || "general").trim().toLowerCase();

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Image file is required." }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ message: "Only image files are allowed." }, { status: 400 });
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ message: "Image must be smaller than 10MB." }, { status: 400 });
  }

  const ext = normalizeExtension(file);
  const safeFolder = folder.replace(/[^a-z0-9_-]/g, "") || "general";
  const path = `${safeFolder}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "image/jpeg",
    });

  if (uploadError) {
    return NextResponse.json(
      {
        message:
          "We could not upload that image. Please ensure bucket 'application-uploads' exists (run supabase/sql/041_host_vendor_applications_foundation.sql).",
      },
      { status: 500 }
    );
  }

  const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({
    url: publicUrlData.publicUrl,
    path,
  });
}
