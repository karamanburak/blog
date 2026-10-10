// Canonical origin. NEXT_PUBLIC_SITE_URL overrides it, e.g. for preview deploys.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://blog.karamanburak.com").replace(/\/$/, "");

export const SITE = {
  name: "Burak Karaman",
  title: "Burak Karaman · Engineering notes",
  description:
    "Notes from building real software: concurrency, databases, testing, and working with AI coding agents. By Burak Karaman, full stack developer in Hamburg.",
  author: "Burak Karaman",
  locale: "en_US",
  links: {
    portfolio: "https://www.karamanburak.com",
    github: "https://github.com/karamanburak",
    linkedin: "https://www.linkedin.com/in/karamanburak",
  },
} as const;
