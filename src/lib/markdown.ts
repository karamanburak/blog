import type { Element, Root } from "hast";
import { toString } from "hast-util-to-string";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";

export type TocItem = { id: string; text: string; depth: 2 | 3 };

// "img/cover.png" in a post folder → "/posts/<slug>/cover.png" in public/
export function assetPath(slug: string, src: string): string {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/")) return src;
  return `/posts/${slug}/${src.replace(/^\.?\/?(img\/)?/, "")}`;
}

// Relative image paths point at the post's own img/ folder; images load lazily and
// a lone image becomes a <figure> with its alt text as the caption.
function rehypePostImages(slug: string) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "img") return;
      node.properties.src = assetPath(slug, String(node.properties.src || ""));
      node.properties.loading = "lazy";
      node.properties.decoding = "async";
      const alt = String(node.properties.alt || "");
      if (parent && parent.type === "element" && parent.tagName === "p" && parent.children.length === 1 && alt) {
        parent.tagName = "figure";
        parent.children = [node, { type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: alt }] }];
      }
      void index;
    });
  };
}

// Headings get a "#" link for sharing; h2/h3 feed the table of contents.
function rehypeHeadings(toc: TocItem[]) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = String(node.properties.id || "");
      if (!id) return;
      toc.push({ id, text: toString(node), depth: node.tagName === "h2" ? 2 : 3 });
      node.children.push({
        type: "element",
        tagName: "a",
        properties: { href: `#${id}`, className: ["heading-anchor"], ariaLabel: `Link to this section` },
        children: [{ type: "text", value: "#" }],
      });
    });
  };
}

// External links open in a new tab without leaking the referrer window.
function rehypeExternalLinks() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "a") return;
      const href = String(node.properties.href || "");
      if (/^https?:\/\//.test(href)) {
        node.properties.target = "_blank";
        node.properties.rel = ["noopener", "noreferrer"];
      }
    });
  };
}

// Raw HTML in Markdown is dropped (no allowDangerousHtml), so the output is safe to inject.
export async function renderMarkdown(markdown: string, slug: string): Promise<{ html: string; toc: TocItem[] }> {
  const toc: TocItem[] = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeHeadings, toc)
    .use(rehypePostImages, slug)
    .use(rehypeExternalLinks)
    .use(rehypePrettyCode, {
      theme: { light: "github-light", dark: "github-dark-dimmed" },
      keepBackground: false,
      defaultLang: { block: "plaintext", inline: "plaintext" },
    })
    .use(rehypeStringify)
    .process(markdown);
  return { html: String(file), toc };
}
