"use client";
import { useEffect, useState } from "react";
import { compactNumber } from "@/lib/format";
import { EyeIcon, HeartIcon } from "../Icons";

type Stats = { enabled: boolean; views?: number; likes?: number; liked?: boolean };

// Counts this visit once and shows views and likes. Renders nothing while counters are not configured.
export function useStats(slug: string) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/posts/${slug}/stats`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "view" }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: Stats | null) => !cancelled && setStats(s))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const toggleLike = async () => {
    if (!stats?.enabled) return;
    const like = !stats.liked;
    // optimistic, then the server's numbers
    setStats({ ...stats, liked: like, likes: Math.max(0, (stats.likes || 0) + (like ? 1 : -1)) });
    const res = await fetch(`/api/posts/${slug}/stats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: like ? "like" : "unlike" }),
    }).catch(() => null);
    if (res?.ok) setStats(await res.json());
  };

  return { stats, toggleLike };
}

export default function PostStats({ slug }: { slug: string }) {
  const { stats, toggleLike } = useStats(slug);
  if (!stats?.enabled) return null;
  return (
    <div className="flex items-center gap-3 font-mono text-xs text-muted">
      <span className="inline-flex items-center gap-1.5" title="Views">
        <EyeIcon className="h-3.5 w-3.5" /> {compactNumber(stats.views || 0)}
      </span>
      <button
        type="button"
        onClick={toggleLike}
        aria-pressed={stats.liked}
        aria-label={stats.liked ? "Unlike this post" : "Like this post"}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors ${
          stats.liked ? "border-rose-500/40 text-rose-500" : "border-line hover:border-rose-500/40 hover:text-rose-500"
        }`}
      >
        <HeartIcon className="h-3.5 w-3.5" filled={stats.liked} /> {compactNumber(stats.likes || 0)}
      </button>
    </div>
  );
}
