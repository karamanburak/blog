import { SITE } from "@/lib/site";
import { GithubIcon, LinkedinIcon, RssIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="font-mono text-sm text-fg">
            <span className="text-accent">$</span> echo &quot;thanks for reading&quot;
          </p>
          <p className="mt-1 text-sm text-muted">
            © {new Date().getFullYear()} {SITE.author} ·{" "}
            <a href={SITE.links.portfolio} className="underline decoration-line underline-offset-4 hover:text-fg">
              karamanburak.com
            </a>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { href: SITE.links.github, label: "GitHub", Icon: GithubIcon },
            { href: SITE.links.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
            { href: "/rss.xml", label: "RSS feed", Icon: RssIcon },
          ].map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-fg/30 hover:text-fg"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
