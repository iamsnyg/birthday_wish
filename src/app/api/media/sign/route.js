import crypto from "crypto";
import { NextResponse } from "next/server";
import { isCloudinaryConfigured } from "@/utils/cloudinary";

function randomId(prefix = "m") {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${out}`;
}

/**
 * Generates a short-lived signed upload signature so the browser can upload
 * large audio (MP3/M4A/WAV) and images DIRECTLY to Cloudinary, bypassing
 * Vercel/serverless 4.5MB request body limits.
 */
export async function POST(request) {
  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json({ enabled: false });
    }
    const body = await request.json().catch(() => ({}));
    const isAudio = body?.kind === "audio";
    const folder = isAudio ? "birthday_wish/audio" : "birthday_wish/images";
    const publicId = randomId(isAudio ? "aud" : "img");
    const timestamp = String(Math.floor(Date.now() / 1000));
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();

    const paramsToSign = { folder, public_id: publicId, timestamp };
    const signatureString = Object.keys(paramsToSign)
      .sort()
      .map((k) => `${k}=${paramsToSign[k]}`)
      .join("&");
    const signature = crypto
      .createHash("sha1")
      .update(`${signatureString}${apiSecret}`)
      .digest("hex");

    return NextResponse.json({
      enabled: true,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME.trim(),
      apiKey: process.env.CLOUDINARY_API_KEY.trim(),
      timestamp,
      folder,
      publicId,
      signature,
      resourceType: isAudio ? "video" : "image"
    });
  } catch (err) {
    return NextResponse.json(
      { enabled: false, error: err?.message || "Sign failed" },
      { status: 500 }
    );
  }
}
