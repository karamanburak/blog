import { getAllPosts, getPost } from "@/lib/posts";
import { ogImage } from "@/lib/og";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, { params }: RouteContext<"/og/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return new Response("Not found", { status: 404 });
  return ogImage({ kicker: post.category, title: post.title, footer: `Burak Karaman · ${post.readingMinutes} min read` });
}
