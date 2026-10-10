"use client";
import { useState } from "react";
import { CheckIcon, LinkIcon, LinkedinIcon, XIcon } from "../Icons";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };
  const btn =
    "grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-fg/30 hover:text-fg";
  const enc = encodeURIComponent;
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 font-mono text-xs text-muted">share</span>
      <button type="button" onClick={copy} className={btn} aria-label={copied ? "Link copied" : "Copy link"}>
        {copied ? <CheckIcon className="h-4 w-4 text-accent" /> : <LinkIcon className="h-4 w-4" />}
      </button>
      <a
        className={btn}
        aria-label="Share on LinkedIn"
        target="_blank"
        rel="noopener noreferrer"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}
      >
        <LinkedinIcon />
      </a>
      <a
        className={btn}
        aria-label="Share on X"
        target="_blank"
        rel="noopener noreferrer"
        href={`https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`}
      >
        <XIcon />
      </a>
    </div>
  );
}
