import { NextResponse } from "next/server";
import { saveWishHash, getWishHash } from "@/utils/wishStore";

export async function POST(request) {
  try {
    const body = await request.json();
    const hash = typeof body?.hash === "string" ? body.hash.trim() : "";
    if (!hash || hash.length > 25000) {
      return NextResponse.json({ error: "Invalid hash" }, { status: 400 });
    }
    const id = saveWishHash(hash);
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  const hash = getWishHash(id);
  if (!hash) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ id, hash });
}
