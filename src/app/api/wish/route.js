import { NextResponse } from "next/server";
import { saveWishHash, getWishHash, listWishes, updateWish, deleteWish } from "@/utils/wishStore";
import { isMongoConfigured } from "@/utils/mongodb";

/** CREATE */
export async function POST(request) {
  try {
    const body = await request.json();
    const hash = typeof body?.hash === "string" ? body.hash.trim() : "";
    if (!hash || hash.length > 25000) {
      return NextResponse.json({ error: "Invalid hash" }, { status: 400 });
    }
    const id = await saveWishHash(hash, body?.meta || {});
    return NextResponse.json({
      id,
      provider: isMongoConfigured() ? "mongodb" : "local"
    });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

/** READ (single ?id=xxx OR list ?list=1) */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("list") === "1") {
    const wishes = await listWishes(50);
    return NextResponse.json({
      wishes,
      provider: isMongoConfigured() ? "mongodb" : "local"
    });
  }
  const id = searchParams.get("id") || "";
  const hash = await getWishHash(id);
  if (!hash) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ id, hash });
}

/** UPDATE (keeps the same /w/[id] link!) */
export async function PUT(request) {
  try {
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const hash = typeof body?.hash === "string" ? body.hash.trim() : "";
    if (!id || !hash || hash.length > 25000) {
      return NextResponse.json({ error: "Invalid id or hash" }, { status: 400 });
    }
    await updateWish(id, hash, body?.meta || {});
    return NextResponse.json({
      id,
      updated: true,
      provider: isMongoConfigured() ? "mongodb" : "local"
    });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 400 });
  }
}

/** DELETE */
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }
    const deleted = await deleteWish(id);
    return NextResponse.json({ id, deleted });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 400 });
  }
}
