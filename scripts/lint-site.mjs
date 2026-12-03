import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceDirs = ["scripts", "data", "tests"];
const files = sourceDirs.flatMap((dir) => readdirSync(resolve(root, dir), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".js") || entry.isFile() && entry.name.endsWith(".mjs"))
  .map((entry) => resolve(root, dir, entry.name)));
const failures = [];
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) failures.push(`${file.replace(`${root}\\`, "")}: ${result.stderr.trim()}`);
}
const css = (await import("node:fs/promises")).readFile(resolve(root, "styles.css"), "utf8");
const antiPatterns = [
  [/#(?:fff|ffffff)\b/i, "pure white color"],
  [/radial-gradient\s*\(/i, "decorative radial gradient"],
  [/box-shadow\s*:/i, "decorative drop shadow"],
  [/font-family\s*:[^;]*(?:Inter|Geist|Space Grotesk)/i, "generic display font"],
  [/#[0-9a-f]{3,8}[^;}]*\b(?:purple|violet|neon)\b/i, "unreviewed neon/purple treatment"]
];
for (const [pattern, label] of antiPatterns) if (pattern.test(css)) failures.push(`Stylesheet contains a banned ${label} pattern.`);
if (failures.length) {
  console.error(failures.map((failure) => `FAIL ${failure}`).join("\n"));
  process.exitCode = 1;
} else console.log(`PASS syntax check for ${files.length} JavaScript modules and anti-pattern review.`);
