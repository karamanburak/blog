import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ClockIcon, Logo } from "@/components/Icons";
import ArticleBody from "@/components/post/ArticleBody";
import PostStats from "@/components/post/PostStats";
import ReadingProgress from "@/components/post/ReadingProgress";
import ShareButtons from "@/components/post/ShareButtons";
import Toc from "@/components/post/Toc";
import { formatDate } from "@/lib/format";
import { categorySlug, getAllPosts, getNeighbours, getPost } from "@/lib/posts";
import { SITE, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const image = post.cover ?? `/og/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: `/posts/${post.slug}` },
    robots: post.draft ? { index: false } : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/posts/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [SITE.links.portfolio],
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image] },
  };
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const { prev, next } = getNeighbours(slug);
  const url = `${SITE_URL}/posts/${post.slug}`;

  // Structured data so search engines show the article with author and date
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Person", name: SITE.author, url: SITE.links.portfolio },
    image: post.cover ? `${SITE_URL}${post.cover}` : undefined,
    mainEntityOfPage: url,
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <ReadingProgress target="article" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <article id="article" className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <header className="mx-auto max-w-3xl">
          <Link href="/#posts" className="inline-flex items-center gap-1.5 font-mono text-sm text-muted transition-colors hover:text-fg">
            <ArrowLeft className="h-4 w-4" /> all posts
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/categories/${categorySlug(post.category)}`}
              className="rounded-full bg-accent/12 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent hover:bg-accent/20"
            >
              {post.category}
            </Link>
            {post.draft && (
              <span className="rounded-full border border-amber-500/50 px-2.5 py-1 font-mono text-[11px] uppercase text-amber-600 dark:text-amber-400">
                draft · only visible in dev
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-[1.12] tracking-tight text-balance sm:text-5xl">{post.title}</h1>
          <p className="mt-5 text-lg text-muted text-pretty sm:text-xl">{post.description}</p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
            <div className="flex items-center gap-3">
              <Logo className="h-9 w-9" />
              <div className="text-sm">
                <p className="font-medium">{SITE.author}</p>
                <p className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <ClockIcon className="h-3.5 w-3.5" /> {post.readingMinutes} min read
                  </span>
                  {post.updated && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>updated {formatDate(post.updated, "short")}</span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <PostStats slug={post.slug} />
          </div>
        </header>

        {post.cover && (
          <div className="relative mx-auto mt-10 aspect-[1200/630] max-w-4xl overflow-hidden rounded-2xl border border-line bg-elevated">
            <Image src={post.cover} alt="" fill priority quality={90} sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
          </div>
        )}

        <div className="mt-12 grid gap-10 xl:grid-cols-[1fr_minmax(0,48rem)_1fr]">
          <div className="hidden xl:block" />
          <div className="min-w-0">
            <ArticleBody html={post.html} />

            {post.tags.length > 0 && (
              <div className="mt-12 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <Link
                    key={t}
                    href={`/?tag=${encodeURIComponent(t)}#posts`}
                    className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted transition-colors hover:border-fg/30 hover:text-fg"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <ShareButtons url={url} title={post.title} />
              <a href="#article" className="font-mono text-xs text-muted hover:text-fg">
                ↑ back to top
              </a>
            </div>

            <aside className="mt-10 flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
              <Logo className="h-12 w-12 shrink-0" />
              <div className="flex-1">
                <p className="font-semibold">Written by {SITE.author}</p>
                <p className="mt-1 text-sm text-muted">
                  Full stack developer in Hamburg. I build web products with TypeScript, React, Next.js and Node.js, and tools
                  like Agent Monitor for working with AI coding agents.
                </p>
              </div>
              <a
                href={SITE.links.portfolio}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-3.5 py-2 font-mono text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
              >
                portfolio <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </aside>

            {(prev || next) && (
              <nav aria-label="More posts" className="mt-10 grid gap-4 sm:grid-cols-2">
                {prev ? (
                  <Link href={`/posts/${prev.slug}`} className="group rounded-xl border border-line p-5 transition-colors hover:border-fg/25">
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                      <ArrowLeft className="h-3.5 w-3.5" /> older
                    </span>
                    <p className="mt-2 font-medium leading-snug group-hover:text-accent">{prev.title}</p>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={`/posts/${next.slug}`} className="group rounded-xl border border-line p-5 text-right transition-colors hover:border-fg/25">
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                      newer <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="mt-2 font-medium leading-snug group-hover:text-accent">{next.title}</p>
                  </Link>
                )}
              </nav>
            )}
          </div>
          <aside className="hidden xl:block">
            <div className="sticky top-28">
              <Toc items={post.toc} />
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
