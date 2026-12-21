function toBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Synchronous compact UTF-8 base64url encoder (avoids encodeURIComponent %XX bloat).
 */
export function encodeSharePayloadSync(payload) {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return `u_${toBase64Url(bytes)}`;
}

/**
 * Async deflate-raw compressed base64url encoder (40-65% shorter links).
 */
export async function encodeSharePayloadCompressed(payload) {
  try {
    if (typeof CompressionStream === "undefined") {
      return encodeSharePayloadSync(payload);
    }
    const json = JSON.stringify(payload);
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const buf = await new Response(stream).arrayBuffer();
    return `z_${toBase64Url(new Uint8Array(buf))}`;
  } catch {
    return encodeSharePayloadSync(payload);
  }
}

/**
 * Decodes z_ (deflate-raw), u_ (UTF-8 base64url), or legacy btoa(encodeURIComponent(...)) hashes.
 */
export async function decodeSharePayload(hash) {
  if (!hash) return null;
  if (hash.startsWith("z_")) {
    const bytes = fromBase64Url(hash.slice(2));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const text = await new Response(stream).text();
    return JSON.parse(text);
  }
  if (hash.startsWith("u_")) {
    const bytes = fromBase64Url(hash.slice(2));
    const text = new TextDecoder().decode(bytes);
    return JSON.parse(text);
  }
  // Legacy fallback
  const jsonStr = decodeURIComponent(atob(hash));
  return JSON.parse(jsonStr);
}
