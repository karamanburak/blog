import type { Metadata } from "next";
import { ArrowUpRight, GithubIcon, LinkedinIcon } from "@/components/Icons";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Who writes this blog and what it is about.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 sm:pt-16">
      <p className="font-mono text-sm text-muted">
        <span className="text-accent">$</span> whoami
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">About this blog</h1>
      <div className="article prose mt-8 max-w-none">
        <p>
          I&apos;m Burak Karaman, a full stack developer in Hamburg. Day to day I build web applications with TypeScript,
          React, Next.js and Node.js, from access and licensing logic to APIs, databases and deployment.
        </p>
        <p>
          This blog is where I write up the problems worth remembering: the race condition that only showed up under real
          traffic, the test that passed for the wrong reason, the workflow that made AI coding agents actually useful. Each
          post explains the problem, the options I weighed, what I chose and how I proved it works.
        </p>
        <p>
          Before software I spent five years in film and TV camera crews. Preparing carefully and working precisely under time
          pressure turned out to be useful habits for engineering, too.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={SITE.links.portfolio}
          className="inline-flex items-center gap-1.5 rounded-lg bg-fg px-4 py-2.5 font-mono text-sm text-bg hover:opacity-85"
        >
          portfolio & projects <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <a
          href={SITE.links.github}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 font-mono text-sm text-muted hover:border-fg/30 hover:text-fg"
        >
          <GithubIcon /> github
        </a>
        <a
          href={SITE.links.linkedin}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 font-mono text-sm text-muted hover:border-fg/30 hover:text-fg"
        >
          <LinkedinIcon /> linkedin
        </a>
      </div>
    </div>
  );
}
