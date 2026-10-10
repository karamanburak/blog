"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/lib/posts";
import { ArrowRight, ClockIcon, SearchIcon } from "./Icons";

type Props = { posts: PostMeta[]; categories: { name: string; count: number }[] };

const matches = (p: PostMeta, q: string) =>
  !q || [p.title, p.description, p.category, ...p.tags].join(" ").toLowerCase().includes(q.toLowerCase());

function Meta({ post }: { post: PostMeta }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
      <time dateTime={post.date}>{formatDate(post.date, "short")}</time>
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1">
        <ClockIcon className="h-3.5 w-3.5" /> {post.readingMinutes} min read
      </span>
      {post.draft && <span className="rounded border border-amber-500/50 px-1.5 text-amber-600 dark:text-amber-400">draft</span>}
    </div>
  );
}

function Featured({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/posts/${post.slug}`}
      className="group grid items-center gap-2 overflow-hidden rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-fg/25 sm:p-4 lg:grid-cols-[1.15fr_1fr]"
    >
      <div className="relative aspect-[1200/630] overflow-hidden rounded-xl border border-line bg-elevated">
        {post.cover ? (
          <Image
            src={post.cover}
            alt=""
            fill
            priority
            quality={90}
            sizes="(max-width: 1024px) 100vw, 620px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="bg-grid absolute inset-0" />
        )}
      </div>
      <div className="flex flex-col justify-center gap-4 p-3 sm:p-5 lg:p-6">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-accent/12 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
            Latest
          </span>
          <span className="font-mono text-xs uppercase tracking-wider text-muted">{post.category}</span>
        </div>
        <h2 className="text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl">{post.title}</h2>
        <p className="text-muted text-pretty">{post.description}</p>
        <Meta post={post} />
        <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-sm text-accent">
          read post <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function Row({ post }: { post: PostMeta }) {
  return (
    <li>
      <Link
        href={`/posts/${post.slug}`}
        className="group grid gap-4 rounded-xl p-4 transition-colors hover:bg-surface sm:grid-cols-[9rem_1fr] sm:p-5"
      >
        <div className="relative hidden aspect-[1200/630] overflow-hidden rounded-lg border border-line bg-elevated sm:block">
          {post.cover && <Image src={post.cover} alt="" fill sizes="144px" className="object-cover" />}
        </div>
        <div className="min-w-0">
          <p className="mb-1 font-mono text-xs uppercase tracking-wider text-accent">{post.category}</p>
          <h3 className="text-lg font-semibold leading-snug tracking-tight text-balance transition-colors group-hover:text-accent">
            {post.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted">{post.description}</p>
          <div className="mt-3">
            <Meta post={post} />
          </div>
        </div>
      </Link>
    </li>
  );
}

// Search and category filter run in the browser over the post index; state lives in the URL
// (?q=…&category=…&tag=…) so a filtered view can be shared, without making the page dynamic.
export default function PostExplorer({ posts, categories }: Props) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once after hydration
    setQ(sp.get("q") || "");
    setCategory(sp.get("category"));
    setTag(sp.get("tag"));
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (category) sp.set("category", category);
    if (tag) sp.set("tag", tag);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}#posts` : window.location.pathname + window.location.hash);
  }, [q, category, tag]);

  // "/" focuses the search, as on most developer sites
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtering = Boolean(q || category || tag);
  const visible = useMemo(
    () => posts.filter((p) => matches(p, q) && (!category || p.category === category) && (!tag || p.tags.includes(tag))),
    [posts, q, category, tag],
  );
  const [featured, ...rest] = posts;
  const list = filtering ? visible : rest;

  if (!posts.length) {
    return <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">No posts yet. The first one is on its way.</p>;
  }

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
      active ? "border-fg bg-fg text-bg" : "border-line text-muted hover:border-fg/30 hover:text-fg"
    }`;

  return (
    <div className="space-y-10">
      {!filtering && featured && <Featured post={featured} />}

      <section aria-labelledby="all-posts" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="all-posts" className="font-mono text-sm text-muted">
            <span className="text-accent">$</span> ls posts/{" "}
            <span className="text-fg/60">
              ({visible.length}
              {filtering ? ` of ${posts.length}` : ""})
            </span>
          </h2>
          <label className="relative block sm:w-72">
            <span className="sr-only">Search posts</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search posts…"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-9 text-sm outline-none placeholder:text-muted focus:border-accent"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-[10px] text-muted sm:block">
              /
            </kbd>
          </label>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button type="button" className={chip(!category)} onClick={() => setCategory(null)} aria-pressed={!category}>
              all
            </button>
            {categories.map((c) => (
              <button
                key={c.name}
                type="button"
                className={chip(category === c.name)}
                aria-pressed={category === c.name}
                onClick={() => setCategory(category === c.name ? null : c.name)}
              >
                {c.name.toLowerCase()} <span className="opacity-60">{c.count}</span>
              </button>
            ))}
          </div>
        )}

        {tag && (
          <p className="text-sm text-muted">
            Tagged <span className="font-mono text-fg">#{tag}</span> ·{" "}
            <button type="button" onClick={() => setTag(null)} className="underline underline-offset-4 hover:text-fg">
              clear
            </button>
          </p>
        )}

        {list.length ? (
          <ul className="-mx-4 divide-y divide-line/60 sm:-mx-5">
            {list.map((p) => (
              <Row key={p.slug} post={p} />
            ))}
          </ul>
        ) : filtering ? (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">
            Nothing matches that.{" "}
            <button
              type="button"
              onClick={() => {
                setQ("");
                setCategory(null);
                setTag(null);
              }}
              className="underline underline-offset-4 hover:text-fg"
            >
              Show all posts
            </button>
          </p>
        ) : (
          <p className="font-mono text-sm text-muted">More posts are on the way.</p>
        )}
      </section>
    </div>
  );
}
