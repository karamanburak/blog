import type { MetadataRoute } from "next";
import { getAllPosts, getCategories } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  return [
    { url: SITE_URL, lastModified: posts[0]?.date, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    ...posts.map((p) => ({ url: `${SITE_URL}/posts/${p.slug}`, lastModified: p.updated ?? p.date, priority: 0.8 })),
    ...getCategories().map((c) => ({ url: `${SITE_URL}/categories/${c.slug}`, priority: 0.4 })),
  ];
}
