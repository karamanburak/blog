"use client";
import { MoonIcon, SunIcon } from "./Icons";

// The theme class is set before paint by the script in layout.tsx; this only flips and remembers it.
// Both icons are rendered and CSS shows the right one, so server and client markup always match.
export default function ThemeToggle() {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-fg/30 hover:text-fg"
    >
      <SunIcon className="hidden h-4 w-4 dark:block" />
      <MoonIcon className="h-4 w-4 dark:hidden" />
    </button>
  );
}
