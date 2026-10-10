import "server-only";
import { createHmac } from "node:crypto";

// View and like counters in Upstash Redis, spoken to over its REST API (no SDK needed).
// Without UPSTASH_REDIS_REST_URL / _TOKEN every function is a no-op and the UI hides the counters.
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const countersEnabled = Boolean(URL_ && TOKEN);

const VIEW_WINDOW_S = 6 * 60 * 60; // the same visitor counts once per 6 hours
const LIKE_TTL_S = 365 * 24 * 60 * 60;

type Cmd = (string | number)[];

async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const rows = (await res.json()) as { result?: unknown; error?: string }[];
  return rows.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

// Visitors are recognised by a keyed hash of their IP, never the IP itself.
export function visitorId(ip: string, slug: string): string {
  return createHmac("sha256", TOKEN || "local").update(`${slug}:${ip}`).digest("hex").slice(0, 32);
}

export type Counts = { views: number; likes: number; liked: boolean };

export async function getCounts(slug: string, visitor: string): Promise<Counts | null> {
  if (!countersEnabled) return null;
  const [views, likes, liked] = await pipeline([
    ["GET", `views:${slug}`],
    ["GET", `likes:${slug}`],
    ["EXISTS", `liked:${slug}:${visitor}`],
  ]);
  return { views: Number(views) || 0, likes: Number(likes) || 0, liked: Number(liked) === 1 };
}

export async function recordView(slug: string, visitor: string): Promise<void> {
  if (!countersEnabled) return;
  const [isNew] = await pipeline([["SET", `seen:${slug}:${visitor}`, 1, "NX", "EX", VIEW_WINDOW_S]]);
  if (isNew === "OK") await pipeline([["INCR", `views:${slug}`]]);
}

// One like per visitor; liking twice or unliking without a like changes nothing.
export async function setLike(slug: string, visitor: string, like: boolean): Promise<void> {
  if (!countersEnabled) return;
  const key = `liked:${slug}:${visitor}`;
  if (like) {
    const [isNew] = await pipeline([["SET", key, 1, "NX", "EX", LIKE_TTL_S]]);
    if (isNew === "OK") await pipeline([["INCR", `likes:${slug}`]]);
  } else {
    const [removed] = await pipeline([["DEL", key]]);
    if (Number(removed) === 1) await pipeline([["DECR", `likes:${slug}`]]);
  }
}
