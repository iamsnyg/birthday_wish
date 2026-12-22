import { NextResponse } from "next/server";
import { getWishHash } from "@/utils/wishStore";

export async function GET(request, context) {
  const { id } = await context.params;
  const hash = await getWishHash(id);
  const origin = new URL(request.url).origin;
  if (!hash) {
    return NextResponse.redirect(`${origin}/`);
  }
  return NextResponse.redirect(`${origin}/#${hash}`);
}
