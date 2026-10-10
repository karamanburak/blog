# Blog

Personal engineering blog of Burak Karaman: problems I hit in real projects and how I solved them.

Next.js 16 (App Router, static generation) · TypeScript · Tailwind CSS v4 · Markdown with Shiki code highlighting.
No database: posts are Markdown files in this repo. Optional view and like counters use Upstash Redis.

## Run

```sh
bun install
bun run dev        # http://localhost:3100
bun run build      # production build
bun run typecheck && bun run lint
```

## Write a post

1. Copy `content/_template.md` to `content/posts/<slug>/index.md` (the slug is the URL: lowercase words joined by `-`).
2. Put images in `content/posts/<slug>/img/` and reference them as `img/name.png`.
   A cover of 1200×630 works best; an image's alt text becomes its caption.
3. Keep `draft: true` while writing: drafts show in `bun run dev` only, never in a production build.
4. Remove `draft`, commit, push. Vercel builds and publishes.

Frontmatter: `title`, `description`, `date` (YYYY-MM-DD) and `category` are required; `tags`, `cover`, `updated`, `draft` are optional.
Raw HTML in Markdown is ignored on purpose, so the rendered HTML is always safe.

## What the site does

- Home: latest post, search (press `/`), category and tag filters, all shareable via the URL
- Post: reading progress, table of contents that follows the reader, copy buttons on code, share links, previous/next
- SEO: canonical URLs, Open Graph and Twitter cards (cover, or a generated card at `/og/<slug>`), JSON-LD, sitemap, robots, RSS at `/rss.xml`
- Light and dark theme without a flash, keyboard focus styles, reduced-motion support

## Deploy (Vercel)

1. Import the repo in Vercel. No build settings needed.
2. Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://blog.karamanburak.com`) and add the domain.
3. Optional counters: Vercel → Storage → Upstash Redis (free), which sets
   `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Without them the counters stay hidden.

Visitors are counted once per 6 hours and can like a post once; both use a keyed hash of the IP, never the IP itself.
