"use client";
import { useEffect, useRef } from "react";

const COPY_SVG =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_SVG =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

// Renders the pre-built article HTML and adds a copy button to every code block.
// The HTML comes from our own Markdown with raw HTML disabled (see lib/markdown.ts).
export default function ArticleBody({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const buttons: HTMLButtonElement[] = [];
    root.querySelectorAll<HTMLElement>("figure[data-rehype-pretty-code-figure]").forEach((fig) => {
      const pre = fig.querySelector("pre");
      if (!pre) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-md border border-line bg-surface/90 text-muted opacity-0 transition hover:text-fg focus-visible:opacity-100 group-hover:opacity-100";
      btn.setAttribute("aria-label", "Copy code");
      btn.innerHTML = COPY_SVG;
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          btn.innerHTML = CHECK_SVG;
          btn.setAttribute("aria-label", "Copied");
          setTimeout(() => {
            btn.innerHTML = COPY_SVG;
            btn.setAttribute("aria-label", "Copy code");
          }, 1600);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      });
      fig.classList.add("group");
      fig.appendChild(btn);
      buttons.push(btn);
    });
    return () => buttons.forEach((b) => b.remove());
  }, [html]);

  return <div ref={ref} className="article prose max-w-none" dangerouslySetInnerHTML={{ __html: html }} />;
}
