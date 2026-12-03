export function initMotion({ signal, reducedMotion }) {
  const hero = document.querySelector(".hero");
  const figure = document.querySelector(".hero-portrait");
  const portrait = figure?.querySelector("img");
  let frame = 0;
  let x = 0;
  let y = 0;
  let active = false;
  let maskWorker = null;

  const installCutout = async () => {
    if (!portrait || !figure || figure.classList.contains("cutout-ready")) return;
    if (window.matchMedia("(max-width: 760px)").matches) return;
    try {
      if (signal.aborted) return;
      if (!("OffscreenCanvas" in window) || !("Worker" in window)) return;
      const worker = new Worker(new URL("./portrait-mask-worker.js", import.meta.url), { type: "module" });
      maskWorker = worker;
      const canvas = await new Promise(resolve => {
        let settled = false;
        const finish = value => {
          if (settled) return;
          settled = true;
          worker.terminate();
          if (maskWorker === worker) maskWorker = null;
          resolve(value);
        };
        worker.addEventListener("message", event => {
          const bitmap = event.data.bitmap;
          if (!bitmap) return finish(null);
          const output = document.createElement("canvas");
          output.className = "portrait-cutout";
          output.width = bitmap.width;
          output.height = bitmap.height;
          output.setAttribute("role", "img");
          output.setAttribute("aria-label", portrait.alt);
          output.getContext("2d")?.drawImage(bitmap, 0, 0);
          bitmap.close();
          finish(output);
        }, { once: true });
        worker.addEventListener("error", () => finish(null), { once: true });
        signal.addEventListener("abort", () => finish(null), { once: true });
        worker.postMessage({ src: portrait.currentSrc || portrait.src });
      });
      if (!canvas || signal.aborted || !figure.isConnected) return;
      figure.append(canvas);
      figure.classList.add("cutout-ready");
      portrait.hidden = true;
    } catch {
      // The unmodified source image remains visible when browser masking is unavailable.
    }
  };
  if (portrait?.complete && portrait.naturalWidth > 0) void installCutout();
  else portrait?.addEventListener("load", () => void installCutout(), { once: true, signal });

  const reset = () => {
    active = false;
    if (figure) {
      figure.style.removeProperty("--portrait-x");
      figure.style.removeProperty("--portrait-y");
    }
  };
  const update = () => {
    frame = 0;
    if (!active || !figure || reducedMotion.matches) return;
    figure.style.setProperty("--portrait-x", `${x.toFixed(1)}px`);
    figure.style.setProperty("--portrait-y", `${y.toFixed(1)}px`);
  };
  const onMove = (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || !hero || !figure) return;
    const bounds = hero.getBoundingClientRect();
    x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 4;
    y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 3;
    active = true;
    if (!frame) frame = requestAnimationFrame(update);
  };
  hero?.addEventListener("pointermove", onMove, { passive: true, signal });
  hero?.addEventListener("pointerleave", reset, { signal });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches) reset();
  }, { signal });

  return () => {
    cancelAnimationFrame(frame);
    maskWorker?.terminate();
    reset();
  };
}
