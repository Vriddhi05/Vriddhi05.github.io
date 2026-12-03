import { featuredProjects, projects } from "../data/projects.js";

const makeText = (tag, className, text) => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

function openCase(project, dialog, content, trigger) {
  const detail = document.createElement("div");
  detail.className = "case-study-content";
  const heading = document.createElement("p");
  heading.className = "eyebrow";
  heading.textContent = `${project.discipline} · ${project.status}`;
  const title = makeText("h2", "case-title", project.name);
  title.id = "caseTitle";
  const summary = makeText("p", "case-summary", project.summary);
  const stack = makeText("p", "case-stack", project.stack.join(" · "));
  detail.append(heading, title, summary, stack);

  for (const [label, value] of [["Architecture", project.architecture], ["Engineering decisions", project.decisions.join(" ")], ["Verification", project.verification], ["Current boundary", project.boundary]]) {
    const section = document.createElement("section");
    section.className = "case-block";
    section.append(makeText("h3", "", label), makeText("p", "", value));
    detail.append(section);
  }
  const link = document.createElement("a");
  link.className = "case-repository";
  link.href = project.repository;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = "Open public repository ↗";
  detail.append(link);
  content.replaceChildren(detail);

  const show = () => dialog.showModal();
  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    trigger.style.viewTransitionName = "selected-project";
    detail.style.viewTransitionName = "selected-project";
    const transition = document.startViewTransition(show);
    transition.finished.finally(() => {
      trigger.style.viewTransitionName = "";
      detail.style.viewTransitionName = "";
    });
  } else show();
}

function featuredRow(project, index, dialog, content, signal) {
  const article = document.createElement("article");
  article.className = `feature-row feature-row-${(index % 3) + 1}`;
  article.id = `project-${project.id}`;
  const meta = document.createElement("div");
  meta.className = "feature-meta";
  meta.append(makeText("span", "feature-number", String(index + 1).padStart(2, "0")), makeText("span", "", project.discipline));
  const main = document.createElement("div");
  main.className = "feature-main";
  const status = makeText("p", "feature-status", project.status);
  const titleButton = makeText("button", "feature-title", project.name);
  titleButton.type = "button";
  titleButton.setAttribute("aria-label", `Read the ${project.name} case study`);
  titleButton.addEventListener("click", () => openCase(project, dialog, content, titleButton), { signal });
  const summary = makeText("p", "feature-summary", project.summary);
  const actions = document.createElement("div");
  actions.className = "feature-actions";
  const caseLink = makeText("button", "text-link", "Read case study ↗");
  caseLink.type = "button";
  caseLink.addEventListener("click", () => openCase(project, dialog, content, titleButton), { signal });
  const repo = makeText("a", "text-link", "Source repository ↗");
  repo.href = project.repository;
  repo.target = "_blank";
  repo.rel = "noreferrer";
  actions.append(caseLink, repo);
  main.append(status, titleButton, summary, actions);

  const architecture = document.createElement("div");
  architecture.className = "feature-architecture";
  architecture.append(makeText("p", "eyebrow", "ARCHITECTURE / PROJECT NOTES"));
  if (project.image) {
    const figure = document.createElement("figure");
    figure.className = "feature-media";
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.imageAlt;
    image.width = project.imageWidth;
    image.height = project.imageHeight;
    image.loading = "lazy";
    image.decoding = "async";
    const caption = makeText("figcaption", "", project.imageCaption);
    figure.append(image, caption);
    architecture.append(figure);
  }
  architecture.append(makeText("p", "architecture-copy", project.architecture));
  const stack = makeText("p", "feature-stack", project.stack.join(" · "));
  architecture.append(stack);
  article.append(meta, main, architecture);
  return article;
}

function archiveItem(project, dialog, content, signal) {
  const article = document.createElement("article");
  article.className = "archive-item";
  article.dataset.category = project.category;
  article.dataset.searchText = [project.name, project.discipline, project.summary, project.status, ...project.stack].join(" ").toLowerCase();
  const label = makeText("p", "archive-meta", `${project.discipline} · ${project.status}`);
  const titleButton = makeText("button", "archive-title", project.name);
  titleButton.type = "button";
  titleButton.addEventListener("click", () => openCase(project, dialog, content, titleButton), { signal });
  const summary = makeText("p", "archive-summary", project.summary);
  const stack = makeText("p", "archive-stack", project.stack.join(" · "));
  const repo = makeText("a", "archive-repo", "Repository ↗");
  repo.href = project.repository;
  repo.target = "_blank";
  repo.rel = "noreferrer";
  article.append(label, titleButton, summary, stack, repo);
  return article;
}

export function initProjects({ signal }) {
  const dialog = document.querySelector("#caseStudyDialog");
  const content = document.querySelector("#caseStudyContent");
  const featured = document.querySelector("#featuredProjects");
  const archive = document.querySelector("#projectArchive");
  const search = document.querySelector("#projectSearch");
  if (!dialog || !content || !featured || !archive || !search) return () => {};

  featured.replaceChildren(...featuredProjects.map((project, index) => featuredRow(project, index, dialog, content, signal)));
  archive.replaceChildren(...projects.map((project) => archiveItem(project, dialog, content, signal)));

  let category = "all";
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const applyFilters = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const card of archive.children) {
      const matches = (category === "all" || card.dataset.category === category) && card.dataset.searchText.includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    const count = document.querySelector("#archiveCount");
    if (count) count.textContent = `${visible} projects shown · ${projects.length} verified public repositories`;
  };
  search.addEventListener("input", applyFilters, { signal });
  document.querySelector("#archiveForm")?.addEventListener("submit", (event) => event.preventDefault(), { signal });
  for (const button of filterButtons) button.addEventListener("click", () => {
    category = button.dataset.filter || "all";
    filterButtons.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
    applyFilters();
  }, { signal });
  applyFilters();

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  }, { signal });
  return () => {};
}
