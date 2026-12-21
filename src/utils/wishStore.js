import fs from "fs";
import path from "path";
import os from "os";

const STORE_FILE = path.join(os.tmpdir(), "birthday-wish-shortlinks.json");
const memStore = new Map();

function loadDiskStore() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const obj = JSON.parse(raw);
      if (obj && typeof obj === "object") {
        for (const [k, v] of Object.entries(obj)) {
          if (!memStore.has(k)) memStore.set(k, v);
        }
      }
    }
  } catch {}
}

function saveDiskStore() {
  try {
    const obj = Object.fromEntries(memStore.entries());
    fs.writeFileSync(STORE_FILE, JSON.stringify(obj), "utf8");
  } catch {}
}

function randomShortId(len = 6) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function saveWishHash(hash) {
  loadDiskStore();
  // Reuse existing ID if identical hash already stored
  for (const [existingId, existingHash] of memStore.entries()) {
    if (existingHash === hash) return existingId;
  }
  let id = randomShortId(6);
  while (memStore.has(id)) {
    id = randomShortId(6);
  }
  memStore.set(id, hash);
  saveDiskStore();
  return id;
}

export function getWishHash(id) {
  loadDiskStore();
  return memStore.get(id) || null;
}
