export function initAtlas({ signal, reducedMotion }) {
  const rail = document.querySelector("#projectViewport");
  const cards = [...document.querySelectorAll("#featuredProjects .project")];
  const position = document.querySelector("#atlasPosition");
  if (!rail || !cards.length) return () => {};

  let pointerId = null;
  let originX = 0;
  let originScroll = 0;
  let moved = false;
  let velocity = 0;
  let previousX = 0;
  let previousTime = 0;
  let inertiaFrame = 0;
  let clickBlock = false;
  let hasCapture = false;
  let clickReset = 0;

  const nearestIndex = () => {
    const center = rail.scrollLeft + rail.clientWidth / 2;
    return cards.reduce((best, card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      return Math.abs(cardCenter - center) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - center) ? index : best;
    }, 0);
  };
  const updateCards = () => {
    const center = rail.scrollLeft + rail.clientWidth / 2;
    cards.forEach((card) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = (cardCenter - center) / Math.max(rail.clientWidth, 1);
      card.style.setProperty("--card-y", `${Math.max(-10, Math.min(10, distance * 18)).toFixed(1)}deg`);
      card.style.setProperty("--card-z", `${Math.max(-30, 18 - Math.abs(distance) * 90).toFixed(1)}px`);
    });
    if (position) position.textContent = `${String(nearestIndex() + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
  };
  const moveTo = (index) => {
    const target = cards[Math.max(0, Math.min(cards.length - 1, index))];
    if (target) rail.scrollTo({ left: target.offsetLeft - (rail.clientWidth - target.offsetWidth) / 2, behavior: reducedMotion.matches ? "instant" : "smooth" });
  };
  const stopInertia = () => {
    cancelAnimationFrame(inertiaFrame);
    inertiaFrame = 0;
  };
  const coast = () => {
    rail.scrollLeft -= velocity * 16;
    velocity *= 0.92;
    if (Math.abs(velocity) < 0.015) {
      inertiaFrame = 0;
      return;
    }
    inertiaFrame = requestAnimationFrame(coast);
  };
  const onPointerDown = (event) => {
    if (event.button !== 0 || event.target.closest("button") && event.target.closest("button") !== event.target.closest(".project-trigger")) return;
    stopInertia();
    pointerId = event.pointerId;
    originX = previousX = event.clientX;
    originScroll = rail.scrollLeft;
    previousTime = performance.now();
    velocity = 0;
    moved = false;
    hasCapture = false;
  };
  const onPointerMove = (event) => {
    if (event.pointerId !== pointerId) return;
    const delta = event.clientX - originX;
    if (Math.abs(delta) > 5) {
      moved = true;
      rail.classList.add("is-dragging");
      if (!hasCapture) {
        rail.setPointerCapture?.(event.pointerId);
        hasCapture = true;
      }
      if (event.cancelable) event.preventDefault();
    }
    rail.scrollLeft = originScroll - delta;
    const now = performance.now();
    const elapsed = Math.max(1, now - previousTime);
    velocity = (event.clientX - previousX) / elapsed;
    previousX = event.clientX;
    previousTime = now;
  };
  const onPointerUp = (event) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    rail.classList.remove("is-dragging");
    if (moved) {
      clickBlock = true;
      clearTimeout(clickReset);
      clickReset = window.setTimeout(() => { clickBlock = false; }, 80);
      if (!reducedMotion.matches && Math.abs(velocity) > 0.04) inertiaFrame = requestAnimationFrame(coast);
    }
  };
  rail.addEventListener("pointerdown", onPointerDown, { signal });
  rail.addEventListener("pointermove", onPointerMove, { passive: false, signal });
  rail.addEventListener("pointerup", onPointerUp, { signal });
  rail.addEventListener("pointercancel", onPointerUp, { signal });
  rail.addEventListener("click", (event) => {
    if (!clickBlock) return;
    event.preventDefault();
    event.stopPropagation();
    clickBlock = false;
  }, { capture: true, signal });
  rail.addEventListener("scroll", updateCards, { passive: true, signal });
  rail.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); moveTo(nearestIndex() + 1); }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); moveTo(nearestIndex() - 1); }
    if (event.key === "Home") { event.preventDefault(); moveTo(0); }
    if (event.key === "End") { event.preventDefault(); moveTo(cards.length - 1); }
  }, { signal });
  document.querySelector("#atlasPrevious")?.addEventListener("click", () => moveTo(nearestIndex() - 1), { signal });
  document.querySelector("#atlasNext")?.addEventListener("click", () => moveTo(nearestIndex() + 1), { signal });
  const resize = new ResizeObserver(updateCards);
  resize.observe(rail);
  updateCards();

  return () => {
    resize.disconnect();
    stopInertia();
    clearTimeout(clickReset);
    rail.classList.remove("is-dragging");
  };
}
