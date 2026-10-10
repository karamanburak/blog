import PostExplorer from "@/components/PostExplorer";
import { ArrowUpRight } from "@/components/Icons";
import { getAllPosts, getCategories } from "@/lib/posts";
import { SITE } from "@/lib/site";

export default function Home() {
  const posts = getAllPosts();
  const categories = getCategories();
  const topics = [...new Set(posts.flatMap((p) => p.tags))].slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24">
          <p className="font-mono text-sm text-muted">
            <span className="text-accent">$</span> cat ~/blog/README.md<span className="caret ml-0.5 text-accent">▍</span>
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">
            Notes from building <span className="text-accent">real software</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted text-pretty">
            I&apos;m Burak, a full stack developer in Hamburg. I write about the problems I actually hit at work and in
            side projects: concurrency, databases, testing, and getting real value out of AI coding agents. No code
            dumps, just how I got from the bug to the fix.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#posts"
              className="rounded-lg bg-fg px-4 py-2.5 font-mono text-sm text-bg transition-opacity hover:opacity-85"
            >
              read the posts
            </a>
            <a
              href={SITE.links.portfolio}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 font-mono text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg"
            >
              who&apos;s writing <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          {topics.length > 0 && (
            <p className="mt-10 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted">
              {topics.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </p>
          )}
        </div>
      </section>

      <div id="posts" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12 sm:px-6 sm:pt-16">
        <PostExplorer posts={posts} categories={categories.map(({ name, count }) => ({ name, count }))} />
      </div>
    </>
  );
}
