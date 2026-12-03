/** @typedef {{signal: AbortSignal, reducedMotion: MediaQueryList}} MotionContext */

export function initMotion(context) {
  const { signal, reducedMotion } = context;
  document.documentElement.classList.add("js");
  const hero = document.querySelector(".hero");
  const portrait = document.querySelector("#heroPortrait");
  const image = portrait?.querySelector("img");
  const points = document.querySelector("#portraitPoints");
  const status = document.querySelector("#revealStatus");
  const skip = document.querySelector("#skipReveal");
  const displacement = document.querySelector("#liquidDisplacement");
  let sampleTimer = 0;
  let frame = 0;
  let scrollFrame = 0;
  let lastScroll = 0;

  const finishReveal = () => {
    window.clearTimeout(sampleTimer);
    portrait?.classList.add("is-revealed");
    status?.classList.add("is-done");
    if (skip) skip.hidden = true;
  };
  const createReconstruction = () => {
    if (!image || !points || points.childElementCount > 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 180;
    const context2d = canvas.getContext("2d", { willReadFrequently: true });
    if (!context2d) return finishReveal();
    try {
      context2d.drawImage(image, 0, 0, 180, 180);
      const pixels = context2d.getImageData(0, 0, 180, 180).data;
      const svgNS = "http://www.w3.org/2000/svg";
      const dots = document.createDocumentFragment();
      for (let y = 4; y < 180; y += 6) {
        for (let x = 4; x < 180; x += 6) {
          const pixel = (y * 180 + x) * 4;
          const luminance = (pixels[pixel] * 0.2126 + pixels[pixel + 1] * 0.7152 + pixels[pixel + 2] * 0.0722) / 255;
          const dot = document.createElementNS(svgNS, "circle");
          dot.setAttribute("cx", String(x));
          dot.setAttribute("cy", String(y));
          dot.setAttribute("r", (0.22 + (1 - luminance) * 2.15).toFixed(2));
          dot.setAttribute("opacity", (0.15 + (1 - luminance) * 0.7).toFixed(2));
          dots.append(dot);
        }
      }
      points.append(dots);
      if (reducedMotion.matches) finishReveal();
      else sampleTimer = window.setTimeout(finishReveal, 2450);
    } catch {
      finishReveal();
    }
  };

  if (image && points) {
    image.addEventListener("load", createReconstruction, { once: true, signal });
    image.addEventListener("error", () => {
      if (portrait) portrait.hidden = true;
      document.querySelectorAll(".about-portrait").forEach((figure) => { figure.hidden = true; });
      if (status) status.hidden = true;
      if (skip) skip.hidden = true;
    }, { once: true, signal });
    if (image.complete && image.naturalWidth > 0) createReconstruction();
    skip?.addEventListener("click", finishReveal, { signal });
  }

  let pointerX = 0;
  let pointerY = 0;
  const applyPointer = () => {
    frame = 0;
    if (!hero || reducedMotion.matches) return;
    hero.style.setProperty("--bg-x", `${(-pointerX * 5).toFixed(1)}px`);
    hero.style.setProperty("--bg-y", `${(-pointerY * 5).toFixed(1)}px`);
    hero.style.setProperty("--title-x", `${(pointerX * 4).toFixed(1)}px`);
    hero.style.setProperty("--title-y", `${(pointerY * 3).toFixed(1)}px`);
    hero.style.setProperty("--portrait-x", `${(pointerX * 12).toFixed(1)}px`);
    hero.style.setProperty("--portrait-y", `${(pointerY * 10).toFixed(1)}px`);
    if (displacement) displacement.setAttribute("scale", String(2 + Math.round(Math.hypot(pointerX, pointerY) * 9)));
  };
  hero?.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches) return;
    const rect = hero.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    if (!frame) frame = requestAnimationFrame(applyPointer);
  }, { passive: true, signal });
  hero?.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
    if (displacement) displacement.setAttribute("scale", "0");
    if (!frame) frame = requestAnimationFrame(applyPointer);
  }, { signal });

  const reveals = document.querySelectorAll(".scroll-reveal");
  let observer;
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    reveals.forEach((element) => observer.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  const applyScroll = () => {
    scrollFrame = 0;
    if (!portrait || !hero || reducedMotion.matches) return;
    const progress = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.8)));
    portrait.style.opacity = String(1 - progress);
    portrait.style.setProperty("--scroll-y", `${progress * 260}px`);
    document.querySelector(".hero-title")?.style.setProperty("--title-scroll-y", `${progress * 34}px`);
    lastScroll = window.scrollY;
  };
  window.addEventListener("scroll", () => {
    if (Math.abs(window.scrollY - lastScroll) < 8 || scrollFrame) return;
    scrollFrame = requestAnimationFrame(applyScroll);
  }, { passive: true, signal });

  const reducedChange = () => {
    if (reducedMotion.matches) {
      finishReveal();
      if (displacement) displacement.setAttribute("scale", "0");
    }
  };
  reducedMotion.addEventListener?.("change", reducedChange, { signal });
  if (reducedMotion.matches) finishReveal();

  return () => {
    observer?.disconnect();
    clearTimeout(sampleTimer);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(scrollFrame);
  };
}
