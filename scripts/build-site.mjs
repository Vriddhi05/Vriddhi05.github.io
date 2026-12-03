/* Build output is allow-listed to keep source, tests, and development artifacts private. */
import { cp, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const output = resolve(root, "dist");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of ["index.html", "resume.html", "styles.css", "favicon.svg", "robots.txt", "sitemap.xml", "public"]) {
  await cp(resolve(root, entry), resolve(output, entry), { recursive: true });
}
await mkdir(resolve(output, "scripts"), { recursive: true });
for (const module of ["main.js", "motion.js", "portrait-mask.js", "portrait-mask-worker.js", "projects.js", "lab.js"]) {
  await cp(resolve(root, "scripts", module), resolve(output, "scripts", module));
}
await mkdir(resolve(output, "data"), { recursive: true });
await cp(resolve(root, "data/projects.js"), resolve(output, "data/projects.js"));
console.log("Built static portfolio and résumé in dist/.");
