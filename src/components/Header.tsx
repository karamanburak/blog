import Link from "next/link";
import { SITE } from "@/lib/site";
import { ArrowUpRight, Logo, RssIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3" aria-label="Blog home">
          <Logo />
          <span className="font-mono text-sm text-muted transition-colors group-hover:text-fg">
            burak<span className="text-accent">@</span>blog:~$
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          <Link href="/#posts" className="hidden rounded-lg px-3 py-2 font-mono text-sm text-muted transition-colors hover:text-fg sm:block">
            posts
          </Link>
          <Link href="/about" className="rounded-lg px-3 py-2 font-mono text-sm text-muted transition-colors hover:text-fg">
            about
          </Link>
          <a
            href={SITE.links.portfolio}
            className="hidden items-center gap-1 rounded-lg px-3 py-2 font-mono text-sm text-muted transition-colors hover:text-fg md:flex"
          >
            portfolio <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href="/rss.xml"
            aria-label="RSS feed"
            className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-fg/30 hover:text-fg"
          >
            <RssIcon />
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
