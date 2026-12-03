export function initMagnetic({ signal, reducedMotion }) {
  const targets = document.querySelectorAll(".hero-links a, .contact-links a, .archive-jump, .atlas-controls button, .run-button");
  for (const target of targets) {
    target.classList.add("is-magnetic");
    target.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      const bounds = target.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * 0.16;
      const y = (event.clientY - bounds.top - bounds.height / 2) * 0.16;
      target.style.setProperty("--magnetic-x", `${Math.max(-7, Math.min(7, x)).toFixed(1)}px`);
      target.style.setProperty("--magnetic-y", `${Math.max(-7, Math.min(7, y)).toFixed(1)}px`);
    }, { passive: true, signal });
    target.addEventListener("pointerleave", () => {
      target.style.setProperty("--magnetic-x", "0px");
      target.style.setProperty("--magnetic-y", "0px");
    }, { signal });
  }
  return () => targets.forEach((target) => target.classList.remove("is-magnetic"));
}
