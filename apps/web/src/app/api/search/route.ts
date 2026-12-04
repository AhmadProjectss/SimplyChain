import type { NextRequest } from "next/server";
import { searchCoins } from "@/lib/market/coingecko";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 50);
  if (q.length < 2) return Response.json({ results: [] });
  const results = await searchCoins(q);
  if (results === null) return Response.json({ error: "Search unavailable" }, { status: 503 });
  return Response.json({ results });
}
