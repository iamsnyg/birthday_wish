import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

/**
 * Returns a cached MongoDB database handle when MONGODB_URI is configured,
 * or null so callers can gracefully fall back to the local dev store.
 */
export async function getMongoDb() {
  if (!isMongoConfigured()) return null;

  const dbName = process.env.MONGODB_DB_NAME?.trim() || "birthday_wish";

  if (!globalForMongo.__birthdayWishMongoPromise) {
    const client = new MongoClient(process.env.MONGODB_URI.trim(), {
      maxPoolSize: 10
    });
    globalForMongo.__birthdayWishMongoPromise = client
      .connect()
      .then((connectedClient) => {
        console.log(`✅ [MongoDB] Connected successfully (db: "${dbName}")`);
        return connectedClient;
      })
      .catch((err) => {
        globalForMongo.__birthdayWishMongoPromise = null;
        console.error("❌ [MongoDB] Connection failed:", err?.message || err);
        throw err;
      });
  }

  const client = await globalForMongo.__birthdayWishMongoPromise;
  return client.db(dbName);
}
