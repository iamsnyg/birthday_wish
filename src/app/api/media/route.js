import fs from "fs";
import path from "path";
import os from "os";
import { NextResponse } from "next/server";
import { isCloudinaryConfigured, uploadBufferToCloudinary, deleteFromCloudinary } from "@/utils/cloudinary";

const MEDIA_DIR = path.join(os.tmpdir(), "birthday-wish-media");

const MIME_MAP = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".mp4": "audio/mp4",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".opus": "audio/ogg",
  ".flac": "audio/flac",
  ".webm": "audio/webm"
};

function ensureMediaDir() {
  if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
  }
}

function randomId(prefix = "m") {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${out}`;
}

function extFromMime(mime = "", fallback = ".bin") {
  const m = String(mime).toLowerCase();
  if (m.includes("webp")) return ".webp";
  if (m.includes("png")) return ".png";
  if (m.includes("jpeg") || m.includes("jpg")) return ".jpg";
  if (m.includes("gif")) return ".gif";
  if (m.includes("mpeg") || m.includes("mp3")) return ".mp3";
  if (m.includes("wav")) return ".wav";
  if (m.includes("flac")) return ".flac";
  if (m.includes("opus")) return ".opus";
  if (m.includes("mp4") || m.includes("m4a")) return ".m4a";
  if (m.includes("aac")) return ".aac";
  if (m.includes("ogg")) return ".ogg";
  if (m.includes("webm")) return ".webm";
  return fallback;
}

async function persistMediaBuffer(buf, ext) {
  const isAudio = MIME_MAP[ext].startsWith("audio/");
  const prefix = isAudio ? "aud" : "img";
  const publicId = randomId(prefix);
  const fileName = `${publicId}${ext}`;

  // Primary: Cloudinary CDN (when CLOUDINARY_* env vars are set)
  if (isCloudinaryConfigured()) {
    try {
      const result = await uploadBufferToCloudinary(buf, {
        folder: isAudio ? "birthday_wish/audio" : "birthday_wish/images",
        publicId,
        resourceType: "auto",
        mimeType: MIME_MAP[ext],
        fileName
      });
      if (result?.secure_url) {
        return {
          id: result.public_id || fileName,
          url: result.secure_url,
          provider: "cloudinary"
        };
      }
    } catch (err) {
      console.warn("Cloudinary upload failed, falling back to local disk:", err?.message);
    }
  }

  // Fallback: local temp disk
  ensureMediaDir();
  fs.writeFileSync(path.join(MEDIA_DIR, fileName), buf);
  return {
    id: fileName,
    url: `/api/media?id=${fileName}`,
    provider: "local"
  };
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Handle multipart/form-data (audio / image file uploads)
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!file || typeof file.arrayBuffer !== "function") {
        return NextResponse.json({ error: "Missing file" }, { status: 400 });
      }
      if (file.size > 25 * 1024 * 1024) {
        return NextResponse.json({ error: "File too large (max 25MB)" }, { status: 413 });
      }
      const origExt = path.extname(file.name || "").toLowerCase();
      const ext = MIME_MAP[origExt] ? origExt : extFromMime(file.type, ".bin");
      if (!MIME_MAP[ext]) {
        return NextResponse.json({ error: "Unsupported media type" }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      const saved = await persistMediaBuffer(buf, ext);
      return NextResponse.json(saved);
    }

    // Handle JSON dataUrl uploads (compressed Polaroid images)
    const body = await request.json();
    const dataUrl = typeof body?.dataUrl === "string" ? body.dataUrl : "";
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid media payload" }, { status: 400 });
    }
    const mime = match[1];
    const base64Data = match[2];
    const ext = extFromMime(mime, ".webp");
    if (!MIME_MAP[ext]) {
      return NextResponse.json({ error: "Unsupported media type" }, { status: 400 });
    }
    const buf = Buffer.from(base64Data, "base64");
    if (buf.length > 15 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 15MB)" }, { status: 413 });
    }
    const saved = await persistMediaBuffer(buf, ext);
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    ensureMediaDir();
    const { searchParams } = new URL(request.url);
    const rawId = searchParams.get("id") || "";
    const safeName = path.basename(rawId);
    if (!safeName || safeName !== rawId || !/^[a-z0-9_.-]+$/i.test(safeName)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const filePath = path.join(MEDIA_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const ext = path.extname(safeName).toLowerCase();
    const mime = MIME_MAP[ext] || "application/octet-stream";
    const buf = fs.readFileSync(filePath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Length": String(buf.length),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable"
      }
    });
  } catch {
    return NextResponse.json({ error: "Failed to read media" }, { status: 500 });
  }
}

/** DELETE (removes image or audio from Cloudinary or local disk) */
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawId = (searchParams.get("id") || "").trim();
    const type = searchParams.get("type") === "audio" ? "video" : "image";
    if (!rawId) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    // Cloudinary public_id (contains "/" e.g. birthday_wish/images/img_xxx)
    if (isCloudinaryConfigured() && rawId.startsWith("birthday_wish/")) {
      const deleted = await deleteFromCloudinary(rawId, type);
      return NextResponse.json({ id: rawId, deleted, provider: "cloudinary" });
    }

    // Local disk file cleanup
    ensureMediaDir();
    const safeName = path.basename(rawId);
    if (!safeName || safeName !== rawId || !/^[a-z0-9_.-]+$/i.test(safeName)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const filePath = path.join(MEDIA_DIR, safeName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return NextResponse.json({ id: safeName, deleted: true, provider: "local" });
    }
    return NextResponse.json({ id: safeName, deleted: false, provider: "local" });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
