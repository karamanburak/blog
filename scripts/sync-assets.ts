// Copies every post's images (content/posts/<slug>/img/*) to public/posts/<slug>/ so Next can serve them.
// Runs before `dev` and `build`; public/posts/ is generated and ignored by git.
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dir, "..");
const src = path.join(root, "content", "posts");
const out = path.join(root, "public", "posts");

rmSync(out, { recursive: true, force: true });
let copied = 0;
for (const slug of existsSync(src) ? readdirSync(src) : []) {
  const img = path.join(src, slug, "img");
  if (!existsSync(img)) continue;
  cpSync(img, path.join(out, slug), { recursive: true });
  copied += readdirSync(img).length;
}
console.log(`sync-assets: ${copied} file(s) → public/posts/`);
