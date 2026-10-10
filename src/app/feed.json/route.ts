import { getAllPosts } from "@/lib/posts";
import { SITE, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// JSON Feed 1.1 (https://jsonfeed.org). The portfolio reads this to show the latest posts.
export function GET() {
  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: SITE.title,
    home_page_url: SITE_URL,
    feed_url: `${SITE_URL}/feed.json`,
    authors: [{ name: SITE.author, url: SITE.links.portfolio }],
    items: getAllPosts().map((p) => ({
      id: `${SITE_URL}/posts/${p.slug}`,
      url: `${SITE_URL}/posts/${p.slug}`,
      title: p.title,
      summary: p.description,
      image: p.cover ? `${SITE_URL}${p.cover}` : `${SITE_URL}/og/${p.slug}`,
      date_published: `${p.date}T08:00:00Z`,
      tags: [p.category, ...p.tags],
      _reading_minutes: p.readingMinutes,
    })),
  };
  return Response.json(feed, { headers: { "Access-Control-Allow-Origin": "*" } });
}
