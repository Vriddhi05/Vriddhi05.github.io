import { featuredProjects, projects } from "../data/projects.js";

const nodes = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content;
};

function openCase(project, dialog, content, trigger) {
  const detail = nodes(`<div class="case-heading"><span class="eyebrow">${project.discipline} / ${project.status}</span><h2 id="caseTitle">${project.name}</h2><p class="case-summary"></p><p class="case-stack"></p></div><h3>Architecture</h3><p class="case-architecture"></p><h3>Engineering decisions</h3><ul class="case-decisions"></ul><h3>Verification</h3><p class="case-verification"></p><h3>Current boundary</h3><p class="case-boundary"></p><a class="case-repository" target="_blank" rel="noreferrer">Open public repository</a>`);
  detail.querySelector(".case-heading").style.viewTransitionName = "selected-project";
  detail.querySelector(".case-summary").textContent = project.summary;
  detail.querySelector(".case-stack").textContent = project.stack.join(" / ");
  detail.querySelector(".case-architecture").textContent = project.architecture;
  detail.querySelector(".case-verification").textContent = project.verification;
  detail.querySelector(".case-boundary").textContent = project.boundary;
  const list = detail.querySelector(".case-decisions");
  for (const decision of project.decisions) {
    const item = document.createElement("li");
    item.textContent = decision;
    list.append(item);
  }
  const link = detail.querySelector(".case-repository");
  link.href = project.repository;
  content.replaceChildren(detail);
  const show = () => dialog.showModal();
  trigger.style.viewTransitionName = "selected-project";
  if (document.startViewTransition) {
    const transition = document.startViewTransition(show);
    transition.finished.finally(() => { trigger.style.viewTransitionName = ""; });
  } else {
    show();
    trigger.style.viewTransitionName = "";
  }
}

function makeFeatured(project, index, dialog, content, signal) {
  const article = document.createElement("article");
  article.className = "project";
  article.id = `project-${project.id}`;
  const button = document.createElement("button");
  button.className = "project-trigger";
  button.type = "button";
  button.setAttribute("aria-label", `Open the ${project.name} case study`);
  button.append(Object.assign(document.createElement("span"), { className: "project-number", textContent: `${String(index + 1).padStart(2, "0")} / ${project.discipline.toUpperCase()}` }));
  const heading = document.createElement("span");
  heading.className = "project-title";
  heading.setAttribute("role", "heading");
  heading.setAttribute("aria-level", "3");
  heading.textContent = project.name;
  button.append(heading);
  const summary = document.createElement("span");
  summary.className = "project-summary";
  summary.textContent = project.summary;
  button.append(summary);
  const note = document.createElement("span");
  note.className = "project-note";
  note.textContent = project.status.toUpperCase();
  button.append(note);
  button.insertAdjacentHTML("beforeend", '<span class="project-arrow" aria-hidden="true">↗</span>');
  button.addEventListener("click", () => openCase(project, dialog, content, button), { signal });
  article.append(button);
  return article;
}

function makeArchiveCard(project, dialog, content, signal) {
  const card = document.createElement("article");
  card.className = "archive-card";
  card.dataset.category = project.category;
  const meta = document.createElement("span");
  meta.className = "archive-meta";
  meta.textContent = `${project.discipline} / ${project.status}`;
  const open = document.createElement("button");
  open.type = "button";
  open.setAttribute("aria-label", `Open the ${project.name} case study`);
  const heading = document.createElement("h3");
  heading.textContent = project.name;
  open.append(heading);
  open.addEventListener("click", () => openCase(project, dialog, content, open), { signal });
  const summary = document.createElement("p");
  summary.textContent = project.summary;
  const stack = document.createElement("span");
  stack.className = "archive-meta";
  stack.textContent = project.stack.join(" / ");
  const repo = document.createElement("a");
  repo.className = "repo-link";
  repo.href = project.repository;
  repo.target = "_blank";
  repo.rel = "noreferrer";
  repo.textContent = "Source repository ↗";
  card.append(meta, open, summary, stack, repo);
  card.dataset.searchText = [project.name, project.discipline, project.summary, project.status, ...project.stack].join(" ").toLowerCase();
  return card;
}

export function initProjects({ signal }) {
  const dialog = document.querySelector("#caseStudyDialog");
  const content = document.querySelector("#caseStudyContent");
  const featured = document.querySelector("#featuredProjects");
  const archive = document.querySelector("#projectArchive");
  const search = document.querySelector("#projectSearch");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  if (!dialog || !content || !featured || !archive || !search) return () => {};

  featured.replaceChildren(...featuredProjects.map((project, index) => makeFeatured(project, index, dialog, content, signal)));
  archive.replaceChildren(...projects.map((project) => makeArchiveCard(project, dialog, content, signal)));
  const count = document.querySelector("#featuredCount");
  if (count) count.textContent = String(featuredProjects.length).padStart(2, "0");

  let category = "all";
  const applyFilters = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const card of archive.children) {
      const matches = (category === "all" || card.dataset.category === category) && card.dataset.searchText.includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    const countNode = document.querySelector("#archiveCount");
    if (countNode) countNode.textContent = `${String(visible).padStart(2, "0")} PROJECTS / ${projects.length} VERIFIED PUBLIC REPOSITORIES`;
  };
  search.addEventListener("input", applyFilters, { signal });
  document.querySelector("#archiveForm")?.addEventListener("submit", (event) => event.preventDefault(), { signal });
  for (const button of filterButtons) button.addEventListener("click", () => {
    category = button.dataset.filter || "all";
    filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    applyFilters();
  }, { signal });
  applyFilters();

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  }, { signal });
  dialog.addEventListener("close", () => {
    for (const node of featured.querySelectorAll('[style*="view-transition-name"]')) node.style.viewTransitionName = "";
    dialog.querySelector(".case-heading")?.style.removeProperty("view-transition-name");
  }, { signal });

  return () => {};
}
