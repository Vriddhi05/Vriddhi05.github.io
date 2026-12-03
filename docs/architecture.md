# Portfolio architecture

The portfolio is a static GitHub Pages site with no runtime server, external JavaScript framework, analytics, or third-party image dependency. Its native browser modules serve the small set of interactions without a client framework.

## Source layout

| Path | Responsibility |
| --- | --- |
| `index.html` | Semantic sections, recruiter brief, navigation, demonstrations, portrait references, and case-study dialog |
| `resume.html` | Factual résumé page with print/save-to-PDF support |
| `styles.css` | Charcoal/stone visual system, responsive layouts, editorial project compositions, and reduced-motion rules |
| `data/projects.js` | Verified project descriptions, screenshots, architecture, decisions, validation, and boundaries |
| `scripts/main.js` | Module composition and accessible mobile navigation lifecycle |
| `scripts/motion.js` | Optional low-amplitude pointer translation of the portrait image container; worker lifecycle |
| `scripts/portrait-mask.js` / `scripts/portrait-mask-worker.js` | Color-matched browser alpha mask run off the main thread; source portrait remains unchanged |
| `scripts/projects.js` | Data-driven featured studies, archive search/category filters, and native dialog case studies |
| `scripts/lab.js` | Local synthetic GPU formulas, an evidence walkthrough, capability index, and literature architecture explorer |
| `scripts/check-site.mjs` | Local link/image checks, project metadata, résumé presence, tracker review, and portrait SHA-256 assertion |
| `scripts/lint-site.mjs` | JavaScript syntax checks and a small visual anti-pattern guard |
| `tests/portfolio.spec.js` | Eight responsive captures, navigation, case study, demo, reduced-motion, and keyboard checks |
| `.github/workflows/pages.yml` | Lint, validate, build, run Playwright, upload the static artifact, and deploy Pages |

## Interaction boundaries

All interaction is optional. The mobile menu uses `aria-expanded` and closes on link selection or Escape. The case-study dialog is native HTML and supports keyboard dismissal. Search and category filters operate over static, reviewed project metadata.

The GPU slider updates a labeled illustrative relationship; it is not device telemetry. The lifecycle what-if has a visible formula and explicitly does not claim to represent SiliconIQ model output. The evidence workflow and PatchPilot sequence are labeled walkthroughs, not live AI or test execution. The literature explorer follows the repository’s documented architecture and contains no uploaded papers or generated claims. No visitor inputs leave the browser.

The supplied portrait’s neutral background is masked by matching its corner-color field in an off-main-thread canvas worker. Source RGB is retained for the face and opaque foreground; a small feathered alpha edge prevents a hard cut. The PNG and responsive photo variants remain unchanged. If a worker or OffscreenCanvas is unavailable, the page keeps the original unmodified photo. Pointer movement shifts only the portrait image container by a few pixels. Touch devices do not subscribe to that effect, and `prefers-reduced-motion` disables the translation, transitions, and smooth scrolling.

## Static publishing

`npm run build` writes an allow-listed site into `dist/`, including the homepage, résumé, client modules, project data, local images, metadata, and crawl files. It excludes test, lint, and development-server code. GitHub Actions validates, builds, exercises the built site in Chromium, uploads the Pages artifact, and deploys it to the `github-pages` environment.
