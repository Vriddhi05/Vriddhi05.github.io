/** Verified public project metadata used by both the featured rail and archive. */
export const projects = [
  {
    id: "patchpilot", name: "PatchPilot", discipline: "Developer tools", category: "engineering", featured: true,
    repository: "https://github.com/Vriddhi05/PatchPilot", status: "Local debugging workspace",
    summary: "Reproduce Python test failures in isolated snapshots, inspect candidate diffs, and compare targeted with regression runs.",
    stack: ["Python", "FastAPI", "SQLite", "pytest"],
    architecture: "Project ZIP or local folder → guarded snapshot → traceback localization → reviewed diff → isolated validation runs",
    decisions: ["Reject path traversal and symlink entries during archive extraction.", "Keep the original project untouched; each investigation uses an isolated copy.", "Separate candidate metadata and validation results from source snapshots."],
    verification: "The repository includes three fixture projects with passing behavior tests, reproduction tests, correct patches, and deliberately incorrect patches.",
    boundary: "A local engineering tool; it does not patch a user's original project automatically."
  },
  {
    id: "siliconiq", name: "SiliconIQ", discipline: "GPU lifecycle", category: "infrastructure", featured: true,
    image: "./public/images/projects/siliconiq-rul.jpg", imageWidth: 1280, imageHeight: 926, imageAlt: "SiliconIQ RUL laboratory with a synthetic asset holdout and broad estimate intervals", imageCaption: "Actual repository capture · synthetic fleet and evaluation data",
    repository: "https://github.com/Vriddhi05/SiliconIQ", status: "Synthetic engineering prototype",
    summary: "Explore GPU evidence, health, degradation, synthetic RUL, residual value, lifecycle choices, and signed diagnostic passports.",
    stack: ["Next.js", "TypeScript", "FastAPI", "SQLite", "Scikit-learn", "NVML"],
    architecture: "Next.js workspaces → FastAPI domain services → seeded fleet / optional NVML → SQLite evidence and scenario history",
    decisions: ["Separate simulation from device discovery and label generated telemetry.", "Expose evidence completeness beside heuristic health scores.", "Hold out asset identities in the synthetic RUL experiment.", "Hash and sign diagnostic evidence so exported changes can be detected."],
    verification: "17 backend tests and eight Playwright workflows passed; browser captures cover all 12 workspaces at desktop and mobile sizes.",
    boundary: "No physical NVIDIA device was available. Synthetic RUL labels, valuation, energy, and carbon assumptions have no demonstrated fleet validity."
  },
  {
    id: "gpu-observatory", name: "GPU Health Review Dashboard", discipline: "GPU observability", category: "infrastructure", featured: true,
    image: "./public/images/projects/gpu-overview.jpg", imageWidth: 1536, imageHeight: 1024, imageAlt: "GPU Health Review Dashboard showing synthetic device telemetry and anomaly overview", imageCaption: "Actual repository capture · all telemetry is synthetic",
    repository: "https://github.com/Vriddhi05/GPU", status: "Synthetic-data dashboard",
    summary: "Review four simulated GPUs, trace anomaly events back to source readings, filter telemetry, and export CSV.",
    stack: ["Next.js", "TypeScript", "FastAPI", "Pydantic", "Recharts"],
    architecture: "Next.js views → typed REST requests → deterministic telemetry generator → threshold and sustained-signal rules",
    decisions: ["Use a single deterministic response model across overview, telemetry, anomaly, and log views.", "Show the exact source record behind each alert.", "Keep the fallback explicitly labeled when the API cannot be reached."],
    verification: "The public README documents Playwright screenshots and the anomaly thresholds used by the demo.",
    boundary: "It does not poll physical hardware; all bundled readings are synthetic."
  },
  {
    id: "revio", name: "Revio AI", discipline: "Applied AI", category: "ai", featured: true,
    repository: "https://github.com/Vriddhi05/revio-ai", status: "Assessment demo; API status unverified",
    summary: "A tenant-scoped review intelligence workflow combining multilingual analysis, policy retrieval, and response review.",
    stack: ["React", "FastAPI", "LangGraph", "PostgreSQL", "RAG"],
    architecture: "Review import → tenant-scoped storage → language and sentiment analysis → policy retrieval → human-reviewed response workflow",
    decisions: ["Use synthetic content for public walkthroughs.", "Keep reviewer approval in the response path.", "Document the assessment deployment separately from API readiness."],
    verification: "The repository documents six product routes and milestone/evaluation records. Its README reports that the public frontend returned 200 while the Codespaces API tunnel returned 404/auth responses after the latest push.",
    boundary: "The public API and database-backed flows are not verified. Do not enter real customer reviews or private policies."
  },
  {
    id: "modelops", name: "ModelOps Sentinel", discipline: "ML operations", category: "ai", featured: true,
    repository: "https://github.com/Vriddhi05/ModelOps-Sentinel-", status: "Reproducible Iris demo",
    summary: "Serve a versioned scikit-learn model, record every successful prediction, and compare incoming batches with a training reference profile.",
    stack: ["Python", "FastAPI", "scikit-learn", "SQLite", "joblib"],
    architecture: "Training script → versioned pipeline and reference profile → validated FastAPI inference → transactional prediction audit → PSI drift endpoint",
    decisions: ["Train only on a stratified training split; evaluate on held-out Iris rows.", "Load the saved artifact at serving time instead of silently refitting.", "Withhold a prediction when its audit write fails."],
    verification: "The repository documents the 120/30 train/evaluation split, supported API routes, schema bounds, and transactional audit behavior.",
    boundary: "The Iris dataset demonstrates inference and monitoring mechanics; it is not a production classifier."
  },
  {
    id: "literature", name: "Agentic Literature Analysis", discipline: "Research engineering", category: "research", featured: true,
    repository: "https://github.com/Vriddhi05/agentic-literature-analysis", status: "Local research demo",
    summary: "Explore literature collections with semantic vectors, clustering, extractive synthesis, citation checks, and downloadable reports.",
    stack: ["Python", "Sentence Transformers", "pypdf", "Crossref", "FastAPI"],
    architecture: "PDF / TXT / Markdown → text extraction → MiniLM embeddings → cosine-threshold clusters → cited synthesis and export",
    decisions: ["Keep extractive summaries tied to exact source text.", "Separate citation validity from claim support.", "Label research-gap suggestions as hypotheses unless the sources state a limitation.", "Make lexical fallback visible when the encoder is unavailable."],
    verification: "The repository documents 15 MB upload limits, cached CPU embeddings, saved JSON runs, report downloads, Crossref search, and optional LLM synthesis.",
    boundary: "LLM synthesis requires a configured API key. Generated gap questions are not evidence that a research gap exists."
  },
  {
    id: "rbac-capstone", name: "RBAC MERN Capstone", discipline: "Application security", category: "engineering", featured: false,
    repository: "https://github.com/Vriddhi05/Capstone-Project", status: "Public capstone implementation",
    summary: "Role and ownership checks across a React application and MongoDB-backed API, with audit logs and protected routes.",
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT"],
    architecture: "React route guards → Express authentication and authorization middleware → ownership-scoped MongoDB queries → structured audit log",
    decisions: ["Enforce permissions at API boundaries instead of relying on hidden UI controls.", "Scope object reads by role and ownership.", "Use centralized validation and error logging."],
    verification: "The repository README lists unit and integration tests, auth refresh cookies, CSRF handling, request validation, and authorization-denial metrics.",
    boundary: "The README describes the implementation; no live service or external security audit is claimed."
  },
  {
    id: "redux-portfolio", name: "React Portfolio State Lab", discipline: "Frontend systems", category: "product", featured: false,
    repository: "https://github.com/Vriddhi05/Full-Stack-Exp-5-23BAI70621", status: "Course project",
    summary: "A multi-page React portfolio exercise using Redux Toolkit, Context API, routing, a theme toggle, and a message report view.",
    stack: ["React", "Redux Toolkit", "Context API", "React Router", "Material UI"],
    architecture: "React pages and reusable components → Redux message state / Context theme state → derived reports view",
    decisions: ["Keep app-level messages in Redux and theme state in Context.", "Use reusable navigation, project-card, and theme-toggle components."],
    verification: "The repository README documents the pages, state actions, reusable components, and Vite tooling.",
    boundary: "A course exercise. The README describes client-side message state, not a server-backed contact service."
  },
  {
    id: "theme-switching", name: "Theme Switching Dashboard", discipline: "Frontend experiment", category: "product", featured: false,
    repository: "https://github.com/Vriddhi05/theme_switching", status: "Single-page UI exercise",
    summary: "A small admin dashboard prototype with CSS-variable-based light and dark themes controlled by a JavaScript toggle.",
    stack: ["HTML", "CSS custom properties", "JavaScript"],
    architecture: "Theme toggle button → document-level data-theme attribute → CSS custom properties → page color scheme",
    decisions: ["Use a single theme attribute as the state boundary.", "Keep color values in CSS variables so the page switches without re-rendering the layout."],
    verification: "The public source contains light/dark variable sets and a click handler that changes the root data-theme attribute.",
    boundary: "A small frontend exercise; it does not include saved preference, authentication, or backend behavior."
  },
  {
    id: "vite-deployment-lab", name: "React & Vite Deployment Lab", discipline: "Frontend foundations", category: "product", featured: false,
    repository: "https://github.com/Vriddhi05/Full-Stack-Exp-1-23BAI70621", status: "Course experiment",
    summary: "A component-oriented React and Vite single-page application used to practice project structure and GitHub Pages deployment.",
    stack: ["React", "Vite", "JavaScript", "GitHub Actions"],
    architecture: "React components and pages → Vite static build → GitHub Actions artifact → GitHub Pages",
    decisions: ["Separate pages, assets, reusable components, and styles.", "Automate static deployment on pushes instead of issuing manual deploy commands."],
    verification: "The public repository README documents the experiment, component-oriented layout, and Pages deployment workflow.",
    boundary: "An educational deployment exercise rather than a production product."
  }
];

export const featuredProjects = projects.filter((project) => project.featured);
