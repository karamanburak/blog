import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClockIcon } from "@/components/Icons";
import { formatDate } from "@/lib/format";
import { categorySlug, getAllPosts, getCategories } from "@/lib/posts";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

function find(slug: string) {
  return getCategories().find((c) => c.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/categories/[category]">): Promise<Metadata> {
  const c = find((await params).category);
  return c ? { title: `${c.name} posts`, alternates: { canonical: `/categories/${c.slug}` } } : {};
}

export default async function CategoryPage({ params }: PageProps<"/categories/[category]">) {
  const c = find((await params).category);
  if (!c) notFound();
  const posts = getAllPosts().filter((p) => categorySlug(p.category) === c.slug);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 sm:pt-16">
      <Link href="/#posts" className="inline-flex items-center gap-1.5 font-mono text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> all posts
      </Link>
      <p className="mt-10 font-mono text-sm text-muted">
        <span className="text-accent">$</span> ls posts/ | grep {c.slug}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{c.name}</h1>
      <p className="mt-2 text-muted">
        {c.count} post{c.count === 1 ? "" : "s"}
      </p>
      <ul className="mt-10 divide-y divide-line">
        {posts.map((p) => (
          <li key={p.slug} className="py-6">
            <Link href={`/posts/${p.slug}`} className="group block">
              <h2 className="text-xl font-semibold tracking-tight group-hover:text-accent">{p.title}</h2>
              <p className="mt-2 text-muted">{p.description}</p>
              <p className="mt-3 flex items-center gap-3 font-mono text-xs text-muted">
                <time dateTime={p.date}>{formatDate(p.date, "short")}</time>
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3.5 w-3.5" /> {p.readingMinutes} min
                </span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
