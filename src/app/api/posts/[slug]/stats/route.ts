import { NextResponse, type NextRequest } from "next/server";
import { countersEnabled, getCounts, recordView, setLike, visitorId } from "@/lib/counters";
import { isKnownSlug } from "@/lib/posts";

// GET   → { views, likes, liked } (or { enabled: false })
// POST  { action: "view" | "like" | "unlike" } → updated counts
// Only slugs of real posts are accepted, so nobody can fill the store with arbitrary keys.

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export async function GET(req: NextRequest, { params }: RouteContext<"/api/posts/[slug]/stats">) {
  const { slug } = await params;
  if (!isKnownSlug(slug)) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!countersEnabled) return NextResponse.json({ enabled: false });
  try {
    const counts = await getCounts(slug, visitorId(clientIp(req), slug));
    return NextResponse.json({ enabled: true, ...counts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ enabled: false });
  }
}

export async function POST(req: NextRequest, { params }: RouteContext<"/api/posts/[slug]/stats">) {
  const { slug } = await params;
  if (!isKnownSlug(slug)) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!countersEnabled) return NextResponse.json({ enabled: false });

  // same-origin requests only
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { action?: string };
  const visitor = visitorId(clientIp(req), slug);
  try {
    if (body.action === "view") await recordView(slug, visitor);
    else if (body.action === "like" || body.action === "unlike") await setLike(slug, visitor, body.action === "like");
    else return NextResponse.json({ error: "bad action" }, { status: 400 });
    const counts = await getCounts(slug, visitor);
    return NextResponse.json({ enabled: true, ...counts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ enabled: false });
  }
}
