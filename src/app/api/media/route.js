import fs from "fs";
import path from "path";
import os from "os";
import { NextResponse } from "next/server";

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
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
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
  if (m.includes("mp4") || m.includes("m4a")) return ".m4a";
  if (m.includes("aac")) return ".aac";
  if (m.includes("ogg")) return ".ogg";
  if (m.includes("webm")) return ".webm";
  return fallback;
}

export async function POST(request) {
  try {
    ensureMediaDir();
    const contentType = request.headers.get("content-type") || "";

    // Handle multipart/form-data (audio / image file uploads)
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!file || typeof file.arrayBuffer !== "function") {
        return NextResponse.json({ error: "Missing file" }, { status: 400 });
      }
      if (file.size > 15 * 1024 * 1024) {
        return NextResponse.json({ error: "File too large (max 15MB)" }, { status: 413 });
      }
      const origExt = path.extname(file.name || "").toLowerCase();
      const ext = MIME_MAP[origExt] ? origExt : extFromMime(file.type, ".bin");
      if (!MIME_MAP[ext]) {
        return NextResponse.json({ error: "Unsupported media type" }, { status: 400 });
      }
      const prefix = MIME_MAP[ext].startsWith("audio/") ? "aud" : "img";
      const fileName = `${randomId(prefix)}${ext}`;
      const buf = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(path.join(MEDIA_DIR, fileName), buf);
      return NextResponse.json({ id: fileName, url: `/api/media?id=${fileName}` });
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
    const prefix = MIME_MAP[ext].startsWith("audio/") ? "aud" : "img";
    const fileName = `${randomId(prefix)}${ext}`;
    fs.writeFileSync(path.join(MEDIA_DIR, fileName), buf);
    return NextResponse.json({ id: fileName, url: `/api/media?id=${fileName}` });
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
