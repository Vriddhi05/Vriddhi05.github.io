import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const html = readFileSync(resolve(root, "index.html"), "utf8");
const failures = [];
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const idSet = new Set(ids);
const expectedPortraitHash = "1ca1dcc4cc4737df200092f1670a06ecbdfd6aa14832e32157b36a896f0ce282";

if (idSet.size !== ids.length) failures.push("HTML contains duplicate element IDs.");
for (const [, href] of html.matchAll(/\bhref="([^"]+)"/g)) {
  if (href.startsWith("#") && !idSet.has(href.slice(1)) && !href.startsWith("#project-")) failures.push(`Missing anchor target: ${href}`);
  if (href.startsWith("./")) {
    const file = resolve(root, href.slice(2));
    if (file !== root && !file.startsWith(`${root}${sep}`)) failures.push(`Unsafe local URL: ${href}`);
    else if (!existsSync(file) || !statSync(file).isFile()) failures.push(`Missing local link: ${href}`);
  }
}
for (const attribute of ["src", "srcset"]) {
  for (const [, value] of html.matchAll(new RegExp(`\\b${attribute}="([^"]+)"`, "g"))) {
    const candidates = attribute === "srcset" ? value.split(",").map((item) => item.trim().split(/\s+/)[0]) : [value];
    for (const candidate of candidates) {
      if (!candidate.startsWith("./")) continue;
      const file = resolve(root, candidate.slice(2));
      if (file !== root && !file.startsWith(`${root}${sep}`)) failures.push(`Unsafe asset URL: ${candidate}`);
      else if (!existsSync(file) || !statSync(file).isFile()) failures.push(`Missing local asset: ${candidate}`);
    }
  }
}
for (const id of ["hero-title", "about-heading", "work-heading", "archive-heading", "systems-heading", "engine-heading", "contact-heading", "projectViewport", "projectSearch", "caseStudyDialog", "gpuGrid", "workflowSteps", "capabilityMap", "labCanvas"]) {
  if (!idSet.has(id)) failures.push(`Missing required section or interaction: ${id}`);
}
const module = html.match(/<script type="module" src="([^"]+)"/);
if (!module) failures.push("Main interaction module is not linked from HTML.");
else if (!existsSync(resolve(root, module[1].replace(/^\.\//, "")))) failures.push(`Missing main script: ${module[1]}`);
const projectSource = readFileSync(resolve(root, "data/projects.js"), "utf8");
const projectEntries = [...projectSource.matchAll(/id: "([a-z0-9-]+)"/g)].map((match) => match[1]);
if (projectEntries.length < 8) failures.push(`Expected at least eight substantive public project entries; found ${projectEntries.length}.`);
if (new Set(projectEntries).size !== projectEntries.length) failures.push("Project metadata contains duplicate IDs.");
if (/example\.com|TODO/i.test(html)) failures.push("Remove placeholder content before publishing.");
const portrait = readFileSync(resolve(root, "public/images/portrait-original.png"));
const portraitHash = createHash("sha256").update(portrait).digest("hex");
if (portraitHash !== expectedPortraitHash) failures.push("Original portrait bytes have changed.");
for (const modulePath of ["scripts/main.js", "scripts/motion.js", "scripts/projects.js", "scripts/atlas.js", "scripts/lab.js", "scripts/magnetic.js"]) {
  if (!existsSync(resolve(root, modulePath))) failures.push(`Missing interaction module: ${modulePath}`);
}

if (failures.length) {
  console.error(failures.map((failure) => `FAIL ${failure}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`PASS site structure; ${projectEntries.length} verified public project entries; original portrait SHA-256 ${portraitHash}.`);
}
