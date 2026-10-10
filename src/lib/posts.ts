import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { assetPath, renderMarkdown, type TocItem } from "./markdown";

// One folder per post: content/posts/<slug>/index.md, images next to it in img/.
// scripts/sync-assets.ts copies those images to public/posts/<slug>/ before dev and build.
export const POSTS_DIR = path.join(process.cwd(), "content", "posts");

const WORDS_PER_MINUTE = 220;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string;
  category: string;
  tags: string[];
  cover?: string; // public URL
  draft: boolean;
  readingMinutes: number;
};

export type Post = PostMeta & { html: string; toc: TocItem[] };

function toDay(value: unknown, field: string, slug: string): string {
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) throw new Error(`Post "${slug}": invalid ${field} "${String(value)}"`);
  return d.toISOString().slice(0, 10);
}

function readSource(slug: string) {
  const file = path.join(POSTS_DIR, slug, "index.md");
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  for (const field of ["title", "description", "date", "category"]) {
    if (!data[field]) throw new Error(`Post "${slug}": missing "${field}" in frontmatter`);
  }
  const words = content.split(/\s+/).filter(Boolean).length;
  const meta: PostMeta = {
    slug,
    title: String(data.title),
    description: String(data.description),
    date: toDay(data.date, "date", slug),
    updated: data.updated ? toDay(data.updated, "updated", slug) : undefined,
    category: String(data.category),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    cover: data.cover ? assetPath(slug, String(data.cover)) : undefined,
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  };
  return { meta, content };
}

// Drafts are visible in `next dev` so they can be previewed, never in a production build.
const showDrafts = process.env.NODE_ENV !== "production";

export const getAllPosts = cache((): PostMeta[] => {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && SLUG_RE.test(d.name) && fs.existsSync(path.join(POSTS_DIR, d.name, "index.md")))
    .map((d) => readSource(d.name).meta)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  if (!SLUG_RE.test(slug) || !getAllPosts().some((p) => p.slug === slug)) return null;
  const { meta, content } = readSource(slug);
  const { html, toc } = await renderMarkdown(content, slug);
  return { ...meta, html, toc };
});

export function isKnownSlug(slug: string): boolean {
  return getAllPosts().some((p) => p.slug === slug);
}

export function categorySlug(category: string): string {
  return category
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-");
}

export function getCategories(): { name: string; slug: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of getAllPosts()) counts.set(p.category, (counts.get(p.category) || 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: categorySlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// Previous = older, next = newer, matching how a reader moves through a blog.
export function getNeighbours(slug: string): { prev?: PostMeta; next?: PostMeta } {
  const posts = getAllPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  return { prev: posts[i + 1], next: i > 0 ? posts[i - 1] : undefined };
}
