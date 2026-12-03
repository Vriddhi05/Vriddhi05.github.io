import { initAtlas } from "./atlas.js";
import { initLab } from "./lab.js";
import { initMagnetic } from "./magnetic.js";
import { initMotion } from "./motion.js";
import { initProjects } from "./projects.js";

const controller = new AbortController();
const context = {
  signal: controller.signal,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
};
const teardown = [
  initMotion(context),
  initProjects(context),
  initAtlas(context),
  initLab(context),
  initMagnetic(context)
];

window.addEventListener("pagehide", () => {
  controller.abort();
  teardown.forEach((cleanup) => cleanup());
}, { once: true, signal: controller.signal });
