import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-sm text-muted">
        <span className="text-accent">$</span> cat this-page
      </p>
      <p className="mt-2 font-mono text-sm text-red-500">cat: this-page: No such file or directory</p>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted">The post may have moved, or the link has a typo.</p>
      <Link href="/" className="mt-8 inline-block rounded-lg bg-fg px-4 py-2.5 font-mono text-sm text-bg hover:opacity-85">
        cd ~/blog
      </Link>
    </div>
  );
}
