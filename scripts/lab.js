const capabilityNotes = {
  backend: ["Build inspectable Python services with bounded inputs, explicit failure modes, and a durable audit trail.", "patchpilot"],
  ai: ["Treat model and retrieval output as evidence to review, with evaluation data and uncertainty boundaries.", "revio"],
  products: ["Connect accessible application interfaces to clear service contracts and state that users can follow.", "rbac-capstone"],
  reliability: ["Validate behavior with deterministic fixtures, targeted regression checks, and reviewable test evidence.", "patchpilot"],
  research: ["Keep summaries tied to source text and identify generated gap suggestions as hypotheses.", "literature"],
  infrastructure: ["Distinguish synthetic telemetry from device readings and make lifecycle decisions traceable.", "siliconiq"]
};
const literatureStages = [
  ["Collection", "PDF, text, or Markdown documents are extracted within an upload limit."],
  ["Representation", "Sentence embeddings organize passages for semantic comparison."],
  ["Synthesis", "Extractive summaries stay linked to source passages and citations."],
  ["Hypothesis", "Suggested research gaps remain hypotheses unless the evidence supports them."]
];

export function initLab({ signal, reducedMotion }) {
  const setText = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  const lifeSlider = document.querySelector("#lifeInput");
  const updateLife = (value = Number(lifeSlider?.value ?? 46)) => {
    const demand = Number(value);
    const remaining = Math.max(6, Math.round(60 - demand * 0.42));
    setText("#lifeInputOutput", `${demand}%`);
    setText("#lifeEstimate", `${remaining} months`);
    lifeSlider?.setAttribute("aria-valuetext", `${demand} percent assumed workload; illustrative estimate ${remaining} months`);
  };
  const svg = document.querySelector("#gpuGrid");
  const slider = document.querySelector("#gpuLoad");
  if (svg && slider) {
    const ns = "http://www.w3.org/2000/svg";
    const cells = [];
    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 12; column += 1) {
        const cell = document.createElementNS(ns, "rect");
        cell.setAttribute("x", String(16 + column * 36));
        cell.setAttribute("y", String(20 + row * 34));
        cell.setAttribute("width", "28");
        cell.setAttribute("height", "26");
        cell.classList.add("gpu-cell");
        svg.append(cell);
        cells.push(cell);
      }
    }
    const updateLoad = () => {
      const load = Number(slider.value);
      const activeCount = Math.round(load / 100 * cells.length);
      cells.forEach((cell, index) => {
        cell.classList.toggle("is-active", index < activeCount);
        cell.classList.toggle("is-hot", index < activeCount && index >= cells.length * 0.72);
      });
      setText("#gpuLoadValue", `${load}%`);
      setText("#gpuOutput", `${load}%`);
      setText("#gpuTempValue", `${Math.round(35 + load * 0.56)} °C`);
      setText("#gpuFanValue", `${Math.round(18 + load * 0.72)}%`);
      slider.setAttribute("aria-valuetext", `${load} percent in a synthetic workload model`);
      const lifeSlider = document.querySelector("#lifeInput");
      if (lifeSlider) {
        lifeSlider.value = String(load);
        updateLife(load);
      }
    };
    slider.addEventListener("input", updateLoad, { signal });
    updateLoad();
  }

  lifeSlider?.addEventListener("input", () => updateLife(), { signal });
  updateLife();

  const capabilityMap = document.querySelector("#capabilityMap");
  const capabilityDetail = document.querySelector("#capabilityDetail");
  const capabilityProject = document.querySelector("#capabilityProject");
  capabilityMap?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-capability]");
    if (!button) return;
    capabilityMap.querySelectorAll("[data-capability]").forEach((node) => node.setAttribute("aria-pressed", String(node === button)));
    const [copy, project] = capabilityNotes[button.dataset.capability] || ["Explore the engineering practice in the public project archive.", "patchpilot"];
    if (capabilityDetail) capabilityDetail.textContent = copy;
    if (capabilityProject) capabilityProject.href = `#project-${project}`;
    if (capabilityProject) capabilityProject.textContent = `See ${project === "siliconiq" ? "SiliconIQ" : project === "literature" ? "Literature Analysis" : project === "revio" ? "Revio AI" : project === "rbac-capstone" ? "RBAC Capstone" : "PatchPilot"}`;
  }, { signal });

  const runButton = document.querySelector("#runWorkflow");
  const steps = [...document.querySelectorAll("#workflowSteps [data-step]")];
  let workflowController;
  const delay = (time, abortSignal) => new Promise((resolve) => {
    if (abortSignal.aborted) return resolve();
    const timer = window.setTimeout(resolve, time);
    abortSignal.addEventListener("abort", () => { window.clearTimeout(timer); resolve(); }, { once: true });
  });
  runButton?.addEventListener("click", async () => {
    workflowController?.abort();
    workflowController = new AbortController();
    const active = workflowController.signal;
    runButton.disabled = true;
    steps.forEach((step, index) => {
      step.classList.remove("is-complete");
      if (index === 0) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
    });
    const status = document.querySelector("#workflowStatus");
    const stages = ["READING SOURCE RECORDS", "CHECKING COVERAGE", "COMPARING TRENDS", "PREPARING A HUMAN REVIEW"];
    for (let index = 0; index < steps.length; index += 1) {
      if (active.aborted) break;
      steps.forEach((step, stepIndex) => {
        step.classList.toggle("is-complete", stepIndex < index);
        if (stepIndex === index) step.setAttribute("aria-current", "step"); else step.removeAttribute("aria-current");
      });
      if (status) status.textContent = `WALKTHROUGH · ${stages[index]}`;
      await delay(reducedMotion.matches ? 30 : 260, active);
    }
    if (!active.aborted) {
      steps.forEach((step) => { step.classList.add("is-complete"); step.removeAttribute("aria-current"); });
      if (status) status.textContent = "COMPLETE · HUMAN REVIEW IS REQUIRED";
      runButton.disabled = false;
      runButton.textContent = "Run again";
    }
  }, { signal });

  const literatureMap = document.querySelector("#literatureMap");
  literatureMap?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-lit-step]");
    if (!button) return;
    literatureMap.querySelectorAll("[data-lit-step]").forEach((node) => node.setAttribute("aria-pressed", String(node === button)));
    setText("#literatureDetail", literatureStages[Number(button.dataset.litStep)]?.[1] || "Select a documented analysis stage.");
  }, { signal });

  return () => workflowController?.abort();
}
