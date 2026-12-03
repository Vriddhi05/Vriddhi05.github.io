const capabilityNotes = {
  backend: "Build inspectable Python services with bounded inputs, explicit failure modes, and an audit trail.",
  ai: "Use models as components with visible inputs, evaluation data, fallbacks, and uncertainty boundaries.",
  products: "Connect accessible interfaces to typed API contracts and state that users can reason about.",
  reliability: "Validate behavior through deterministic tests, browser workflows, and reviewable evidence.",
  research: "Keep analysis linked to its sources and distinguish extracted evidence from generated hypotheses.",
  infrastructure: "Separate telemetry from simulation and make operational decisions traceable to evidence."
};

export function initLab({ signal, reducedMotion }) {
  const cleanups = [];
  const svg = document.querySelector("#gpuGrid");
  const slider = document.querySelector("#gpuLoad");
  const setText = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };

  if (svg && slider) {
    const ns = "http://www.w3.org/2000/svg";
    const cells = [];
    const startX = 14;
    const startY = 22;
    const width = 25;
    const height = 22;
    const gap = 6;
    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 12; column += 1) {
        const cell = document.createElementNS(ns, "rect");
        cell.setAttribute("x", String(startX + column * (width + gap)));
        cell.setAttribute("y", String(startY + row * (height + gap)));
        cell.setAttribute("width", String(width));
        cell.setAttribute("height", String(height));
        cell.setAttribute("rx", "2");
        cell.classList.add("gpu-cell");
        svg.append(cell);
        cells.push(cell);
      }
    }
    const chip = document.createElementNS(ns, "rect");
    chip.setAttribute("x", "149"); chip.setAttribute("y", "67"); chip.setAttribute("width", "182"); chip.setAttribute("height", "48"); chip.setAttribute("rx", "3"); chip.classList.add("gpu-chip");
    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", "240"); label.setAttribute("y", "96"); label.setAttribute("text-anchor", "middle"); label.classList.add("gpu-chip-label"); label.textContent = "TENSOR CORE / SIMULATED";
    svg.append(chip, label);
    const updateLoad = () => {
      const load = Number(slider.value);
      const activeCount = Math.round((load / 100) * cells.length);
      cells.forEach((cell, index) => {
        cell.classList.toggle("is-active", index < activeCount);
        cell.classList.toggle("is-hot", index < activeCount && index >= cells.length * 0.72);
      });
      setText("#gpuLoadValue", `${load}%`);
      setText("#gpuOutput", `${load}%`);
      setText("#gpuTempValue", `${Math.round(35 + load * 0.56)} C`);
      setText("#gpuFanValue", `${Math.round(18 + load * 0.72)}%`);
      slider.setAttribute("aria-valuetext", `${load} percent simulated compute load`);
    };
    slider.addEventListener("input", updateLoad, { signal });
    updateLoad();
  }

  const capabilityMap = document.querySelector("#capabilityMap");
  const capabilityDetail = document.querySelector("#capabilityDetail");
  capabilityMap?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-capability]");
    if (!button) return;
    capabilityMap.querySelectorAll("[data-capability]").forEach((node) => node.setAttribute("aria-pressed", String(node === button)));
    if (capabilityDetail) capabilityDetail.textContent = capabilityNotes[button.dataset.capability] || "Explore the engineering practice and the public repositories that demonstrate it.";
  }, { signal });

  const runButton = document.querySelector("#runWorkflow");
  const steps = [...document.querySelectorAll("#workflowSteps [data-step]")];
  let workflowController;
  const delay = (time, abortSignal) => new Promise((resolve) => {
    if (abortSignal.aborted) return resolve();
    const timer = window.setTimeout(resolve, time);
    abortSignal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
  });
  runButton?.addEventListener("click", async () => {
    workflowController?.abort();
    workflowController = new AbortController();
    const abortSignal = workflowController.signal;
    runButton.disabled = true;
    steps.forEach((step, index) => {
      step.classList.remove("is-complete");
      if (index === 0) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
    });
    const status = document.querySelector("#workflowStatus");
    if (status) status.textContent = "RUNNING / READING EVIDENCE";
    const stageNames = ["READING EVIDENCE", "CHECKING COVERAGE", "COMPARING TRENDS", "PREPARING REVIEW"];
    for (let index = 0; index < steps.length; index += 1) {
      if (abortSignal.aborted) break;
      steps.forEach((step, stepIndex) => {
        step.classList.toggle("is-complete", stepIndex < index);
        if (stepIndex === index) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
      });
      if (status) status.textContent = `RUNNING / ${stageNames[index]}`;
      await delay(reducedMotion.matches ? 80 : 430, abortSignal);
    }
    if (!abortSignal.aborted) {
      steps.forEach((step) => { step.classList.add("is-complete"); step.removeAttribute("aria-current"); });
      if (status) status.textContent = "COMPLETE / HUMAN REVIEW READY";
      runButton.disabled = false;
      runButton.textContent = "Run again";
    }
  }, { signal });
  cleanups.push(() => workflowController?.abort());

  const canvas = document.querySelector("#labCanvas");
  canvas?.querySelectorAll("[data-draggable-window]").forEach((windowNode) => {
    const grip = windowNode.querySelector(".window-grip");
    if (!grip || !canvas) return;
    let x = 0;
    let y = 0;
    let originX = 0;
    let originY = 0;
    let pointerId = null;
    let previousX = 0;
    let previousY = 0;
    let previousTime = 0;
    let velocityX = 0;
    let velocityY = 0;
    let coastFrame = 0;
    const initialRect = windowNode.getBoundingClientRect();
    const initialCanvasRect = canvas.getBoundingClientRect();
    const clampPosition = (nextX, nextY) => {
      const margin = 8;
      return {
        x: Math.max(initialCanvasRect.left + margin - initialRect.left, Math.min(initialCanvasRect.right - margin - initialRect.right, nextX)),
        y: Math.max(initialCanvasRect.top + margin - initialRect.top, Math.min(initialCanvasRect.bottom - margin - initialRect.bottom, nextY))
      };
    };
    const setPosition = (nextX, nextY) => {
      const bounded = clampPosition(nextX, nextY);
      x = bounded.x;
      y = bounded.y;
      windowNode.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      grip.setAttribute("aria-valuetext", `Window moved ${Math.round(x)} pixels horizontally and ${Math.round(y)} pixels vertically`);
    };
    const stopCoast = () => { cancelAnimationFrame(coastFrame); coastFrame = 0; };
    const coast = () => {
      setPosition(x + velocityX * 16, y + velocityY * 16);
      velocityX *= 0.9;
      velocityY *= 0.9;
      if (Math.hypot(velocityX, velocityY) < 0.02) { coastFrame = 0; return; }
      coastFrame = requestAnimationFrame(coast);
    };
    grip.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      stopCoast();
      pointerId = event.pointerId;
      originX = previousX = event.clientX;
      originY = previousY = event.clientY;
      previousTime = performance.now();
      velocityX = velocityY = 0;
      windowNode.classList.add("is-dragging");
      grip.setAttribute("aria-pressed", "true");
      grip.setPointerCapture(event.pointerId);
    }, { signal });
    grip.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointerId) return;
      if (event.cancelable) event.preventDefault();
      setPosition(x + event.clientX - originX, y + event.clientY - originY);
      originX = event.clientX;
      originY = event.clientY;
      const now = performance.now();
      const elapsed = Math.max(1, now - previousTime);
      velocityX = (event.clientX - previousX) / elapsed;
      velocityY = (event.clientY - previousY) / elapsed;
      previousX = event.clientX;
      previousY = event.clientY;
      previousTime = now;
    }, { signal });
    const finishDrag = (event) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      windowNode.classList.remove("is-dragging");
      grip.setAttribute("aria-pressed", "false");
      if (!reducedMotion.matches && Math.hypot(velocityX, velocityY) > 0.05) coastFrame = requestAnimationFrame(coast);
    };
    grip.addEventListener("pointerup", finishDrag, { signal });
    grip.addEventListener("pointercancel", finishDrag, { signal });
    grip.addEventListener("keydown", (event) => {
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      const step = event.shiftKey ? 60 : 24;
      setPosition(x + direction[0] * step, y + direction[1] * step);
    }, { signal });
    cleanups.push(stopCoast);
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}
