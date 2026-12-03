import { initMotion } from "./motion.js";

const controller = new AbortController();
const context = {
  signal: controller.signal,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
};
const cleanup = [initMotion(context)];

const loadWhenNear = (selector, load) => {
  const target = document.querySelector(selector);
  if (!target) return;
  let started = false;
  const start = () => {
    if (started || controller.signal.aborted) return;
    started = true;
    void load().then((dispose) => {
      if (controller.signal.aborted) dispose?.();
      else if (dispose) cleanup.push(dispose);
    });
  };
  if (!("IntersectionObserver" in window) || location.hash.startsWith("#project-")) {
    start();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { rootMargin: "850px 0px" });
  observer.observe(target);
  controller.signal.addEventListener("abort", () => observer.disconnect(), { once: true });
};

loadWhenNear("#work", async () => {
  const { initProjects } = await import("./projects.js");
  return initProjects(context);
});
loadWhenNear("#systems", async () => {
  const { initLab } = await import("./lab.js");
  return initLab(context);
});
const menu = document.querySelector("#menuToggle");
const nav = document.querySelector("#siteNav");

menu?.addEventListener("click", () => {
  const isOpen = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!isOpen));
  menu.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  nav?.classList.toggle("is-open", !isOpen);
}, { signal: controller.signal });
nav?.addEventListener("click", (event) => {
  if (!event.target.closest("a") || !menu) return;
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("is-open");
}, { signal: controller.signal });
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !menu || menu.getAttribute("aria-expanded") !== "true") return;
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation");
  nav?.classList.remove("is-open");
  menu.focus();
}, { signal: controller.signal });

window.addEventListener("pagehide", () => {
  controller.abort();
  cleanup.forEach((dispose) => dispose());
}, { once: true, signal: controller.signal });
