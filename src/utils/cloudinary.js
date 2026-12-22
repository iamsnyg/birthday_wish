import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function getCloudinaryCreds() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });
  if (!globalThis.__birthdayWishCloudinaryLogged) {
    globalThis.__birthdayWishCloudinaryLogged = true;
    console.log(`ℹ️ [Cloudinary] Configured (cloud: "${cloudName}")`);
  }
  return { cloudName, apiKey, apiSecret };
}

/**
 * Uploads a raw Buffer (image or audio/MP3) to Cloudinary using the REST API.
 * Shows the exact Cloudinary error body & x-cld-error header on failure.
 */
export async function uploadBufferToCloudinary(
  buffer,
  { folder = "birthday_wish", publicId, resourceType = "auto", mimeType = "application/octet-stream", fileName = "upload" } = {}
) {
  if (!isCloudinaryConfigured()) return null;
  const { cloudName, apiKey, apiSecret } = getCloudinaryCreds();

  const timestamp = String(Math.floor(Date.now() / 1000));
  const paramsToSign = { folder, timestamp };
  if (publicId) paramsToSign.public_id = publicId;

  const signatureString = Object.keys(paramsToSign)
    .sort()
    .map((k) => `${k}=${paramsToSign[k]}`)
    .join("&");
  const signature = crypto
    .createHash("sha1")
    .update(`${signatureString}${apiSecret}`)
    .digest("hex");

  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mimeType }), fileName);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  if (publicId) form.append("public_id", publicId);
  form.append("signature", signature);

  const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
  const res = await fetch(url, { method: "POST", body: form });
  const text = await res.text();

  if (!res.ok) {
    const cldErr = res.headers.get("x-cld-error") || "";
    console.error(`❌ [Cloudinary] Upload failed (HTTP ${res.status}):`, cldErr || text.slice(0, 300));
    throw new Error(cldErr || `Cloudinary HTTP ${res.status}: ${text.slice(0, 180)}`);
  }

  const data = JSON.parse(text);
  console.log(`✅ [Cloudinary] Upload success: ${data.secure_url}`);
  return data;
}

/**
 * Deletes an uploaded image or audio asset from Cloudinary.
 */
export async function deleteFromCloudinary(publicId, resourceType = "image") {
  if (!isCloudinaryConfigured() || !publicId) return false;
  getCloudinaryCreds();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return true;
  } catch (err) {
    console.warn("Cloudinary delete failed:", err?.message);
    return false;
  }
}
