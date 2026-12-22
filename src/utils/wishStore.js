import fs from "fs";
import path from "path";
import os from "os";
import { getMongoDb, isMongoConfigured } from "@/utils/mongodb";

const STORE_FILE = path.join(os.tmpdir(), "birthday-wish-shortlinks.json");
const COLLECTION = "wishes";
const memStore = new Map();

function loadDiskStore() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const obj = JSON.parse(raw);
      if (obj && typeof obj === "object") {
        for (const [k, v] of Object.entries(obj)) {
          if (!memStore.has(k)) {
            memStore.set(k, typeof v === "string" ? { _id: k, hash: v } : v);
          }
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

/** CREATE */
export async function saveWishHash(hash, meta = {}) {
  const cleanMeta = {
    recipientName: meta.recipientName || "Aarav",
    senderName: meta.senderName || "Riya",
    birthdayDate: meta.birthdayDate || "28 September",
    letterContent: Array.isArray(meta.letterContent) ? meta.letterContent : [],
    mediaUrls: Array.isArray(meta.mediaUrls) ? meta.mediaUrls : [],
    audioUrl: meta.audioUrl || ""
  };

  // Primary: MongoDB Atlas
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      if (db) {
        const col = db.collection(COLLECTION);
        const existing = await col.findOne({ hash }, { projection: { _id: 1 } });
        if (existing?._id) return String(existing._id);

        let id = randomShortId(6);
        while (await col.findOne({ _id: id }, { projection: { _id: 1 } })) {
          id = randomShortId(6);
        }
        await col.insertOne({
          _id: id,
          hash,
          ...cleanMeta,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        return id;
      }
    } catch (err) {
      console.warn("MongoDB save failed, falling back to local store:", err?.message);
    }
  }

  // Fallback: local temp disk + memory
  loadDiskStore();
  for (const [existingId, record] of memStore.entries()) {
    if (record?.hash === hash) return existingId;
  }
  let id = randomShortId(6);
  while (memStore.has(id)) {
    id = randomShortId(6);
  }
  memStore.set(id, {
    _id: id,
    hash,
    ...cleanMeta,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  saveDiskStore();
  return id;
}

/** READ (single) */
export async function getWishHash(id) {
  if (!id) return null;

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      if (db) {
        const doc = await db.collection(COLLECTION).findOne({ _id: id }, { projection: { hash: 1 } });
        if (doc?.hash) return doc.hash;
      }
    } catch (err) {
      console.warn("MongoDB read failed, falling back to local store:", err?.message);
    }
  }

  loadDiskStore();
  const rec = memStore.get(id);
  return typeof rec === "string" ? rec : rec?.hash || null;
}

/** READ (list all wishes for Admin CRUD) */
export async function listWishes(limit = 50) {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      if (db) {
        return await db
          .collection(COLLECTION)
          .find({}, { projection: { hash: 0 } })
          .sort({ updatedAt: -1 })
          .limit(limit)
          .toArray();
      }
    } catch (err) {
      console.warn("MongoDB list failed, falling back to local store:", err?.message);
    }
  }

  loadDiskStore();
  return Array.from(memStore.values())
    .map((r) => (typeof r === "string" ? { _id: "local", hash: r } : { ...r, hash: undefined }))
    .slice(0, limit);
}

/** UPDATE (in-place update keeps same /w/[id] link!) */
export async function updateWish(id, hash, meta = {}) {
  if (!id || !hash) return false;
  const fields = {
    hash,
    updatedAt: new Date()
  };
  if (meta.recipientName !== undefined) fields.recipientName = meta.recipientName;
  if (meta.senderName !== undefined) fields.senderName = meta.senderName;
  if (meta.birthdayDate !== undefined) fields.birthdayDate = meta.birthdayDate;
  if (Array.isArray(meta.letterContent)) fields.letterContent = meta.letterContent;
  if (Array.isArray(meta.mediaUrls)) fields.mediaUrls = meta.mediaUrls;
  if (meta.audioUrl !== undefined) fields.audioUrl = meta.audioUrl;

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      if (db) {
        await db.collection(COLLECTION).updateOne(
          { _id: id },
          { $set: fields, $setOnInsert: { createdAt: new Date() } },
          { upsert: true }
        );
        return true;
      }
    } catch (err) {
      console.warn("MongoDB update failed, falling back to local store:", err?.message);
    }
  }

  loadDiskStore();
  const prev = memStore.get(id);
  const prevObj = prev && typeof prev === "object" ? prev : { _id: id, createdAt: new Date().toISOString() };
  memStore.set(id, {
    ...prevObj,
    ...fields,
    updatedAt: new Date().toISOString()
  });
  saveDiskStore();
  return true;
}

/** DELETE */
export async function deleteWish(id) {
  if (!id) return false;

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      if (db) {
        const res = await db.collection(COLLECTION).deleteOne({ _id: id });
        return res.deletedCount > 0;
      }
    } catch (err) {
      console.warn("MongoDB delete failed, falling back to local store:", err?.message);
    }
  }

  loadDiskStore();
  const existed = memStore.delete(id);
  if (existed) saveDiskStore();
  return existed;
}
