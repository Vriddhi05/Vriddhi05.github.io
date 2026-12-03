# Vriddhi Kakkar — Engineering Index

![GitHub banner: AI and software engineering](https://vriddhi05.github.io/images/github-banner.svg)

An editorial portfolio for AI and software engineering work across Python backends, applied AI, GPU infrastructure, research tooling, and software reliability. The site is built as a static, native HTML/CSS/JavaScript application and deployed with GitHub Pages.

**[Open the portfolio](https://vriddhi05.github.io/)** · **[GitHub profile](https://github.com/Vriddhi05)** · **[LinkedIn](https://www.linkedin.com/in/vriddhi-kakkar-5bb60729b/)**

## Featured engineering work

The featured atlas opens a detailed case study with its architecture, engineering decisions, verification, and current boundaries. Six featured projects sit in a searchable archive of ten verified public repositories.

| Project | Engineering focus | Evidence boundary |
| --- | --- | --- |
| [PatchPilot](https://github.com/Vriddhi05/PatchPilot) | Isolated Python failure reproduction, traceback localization, reviewed diffs, targeted and regression runs | Local debugging workspace; original project remains untouched |
| [SiliconIQ](https://github.com/Vriddhi05/SiliconIQ) | GPU evidence review, heuristic health, synthetic RUL, lifecycle scenarios, signed passports | Synthetic fleet; physical NVML readings and predictive validity are not verified |
| [GPU Health Review Dashboard](https://github.com/Vriddhi05/GPU) | Traceable synthetic telemetry, anomaly rules, investigation views and CSV export | No physical hardware polling |
| [Revio AI](https://github.com/Vriddhi05/revio-ai) | Tenant-scoped review analysis, policy retrieval and human-reviewed response workflow | Assessment demo; public API/database health is unverified; use fictional data |
| [ModelOps Sentinel](https://github.com/Vriddhi05/ModelOps-Sentinel-) | Versioned scikit-learn inference, transactional prediction audit, reference-profile drift checks | Iris dataset demonstration, not a production classifier |
| [Agentic Literature Analysis](https://github.com/Vriddhi05/agentic-literature-analysis) | Semantic document vectors, clustering, cited extractive summaries and report exports | Research hypotheses are labeled; optional LLM needs an API key |

The archive also includes the RBAC MERN capstone, a React/Redux state-management portfolio, a React/Vite deployment lab, and a small theme-switching UI exercise. [See the full repository audit and exclusions](docs/project-inventory.md).

## Signature interactions

- Oversized kinetic typography and a cursor-responsive hero grid.
- The original portrait reconstructs from samples of the supplied photo, then resolves to the photograph. Pointer movement drives a restrained SVG turbulence/displacement effect.
- A perspective project atlas supports horizontal dragging with momentum, arrow-key navigation, and shared-element transitions into case studies.
- Search and discipline filters refine the project archive.
- GPU load map, AI evidence workflow, and capability graph respond to user input; all illustrative telemetry is labeled.
- Engineering lab windows move with pointer or touch drag, coast with inertia, and also respond to arrow keys.
- Scroll reveals, portrait parallax, magnetic links, and hero motion honor `prefers-reduced-motion`.

## Screenshots and recording

Playwright captured the running site in Chromium at the six requested sizes. These are screenshots of the deployed source, not design mockups.

| Viewport | Capture |
| --- | --- |
| 1920 × 1080 | [Full-page PNG](docs/screenshots/1920x1080.png) |
| 1440 × 900 | [Full-page PNG](docs/screenshots/1440x900.png) |
| 1280 × 800 | [Full-page PNG](docs/screenshots/1280x800.png) |
| 768 × 1024 | [Full-page PNG](docs/screenshots/768x1024.png) |
| 390 × 844 | [Full-page PNG](docs/screenshots/390x844.png) |
| 360 × 800 | [Full-page PNG](docs/screenshots/360x800.png) |

![Desktop layout at 1440 × 900](docs/screenshots/1440x900.png)

![Mobile layout at 390 × 844](docs/screenshots/390x844.png)

[Watch the recorded project and workflow interaction](docs/media/engineering-demo.webm). Local Chromium navigation timings and transferred bytes are recorded in [`docs/performance/local-chromium.json`](docs/performance/local-chromium.json); they describe one local run, not a production performance guarantee.

## Architecture

```mermaid
flowchart LR
  HTML[index.html: semantic structure] --> CSS[styles.css: layout and motion]
  HTML --> Main[scripts/main.js: lifecycle and composition]
  Main --> Motion[scripts/motion.js: portrait, pointer, scroll, reduced motion]
  Main --> Projects[scripts/projects.js: archive and case studies]
  Main --> Atlas[scripts/atlas.js: 3D rail and drag momentum]
  Main --> Lab[scripts/lab.js: GPU, workflow, capability graph, windows]
  Main --> Magnetic[scripts/magnetic.js: magnetic controls]
  Projects --> Data[data/projects.js: verified project metadata]
  CI[GitHub Actions] --> Check[Structure and portrait integrity checks]
  CI --> Build[Allowlisted static dist build]
  CI --> E2E[Playwright responsive and interaction tests]
  Build --> Pages[GitHub Pages artifact]
```

The site has no runtime server or framework bundle. Content, visual rules, and interaction modules are separated so the project stays reviewable while publishing as static files. The browser tests use Playwright, and the static build copies only site assets into `dist/`. More detail is in [architecture documentation](docs/architecture.md).

## Run and verify locally

Requires Node.js 22 and npm. From the repository root:

```powershell
npm ci
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
npm run serve
```

Open <http://127.0.0.1:4173/>. The check script validates internal anchors, local assets, required interactions, project metadata, and the original portrait SHA-256. The browser suite covers all six viewport sizes, no horizontal document overflow, browser console and request failures, project selection, filtering, keyboard operation, mouse and touch drag, reduced motion, GPU controls, the animated workflow, screenshots, and a short interaction recording.

The Playwright tests run in the [Pages workflow](.github/workflows/pages.yml) before the static artifact is uploaded. Pushes to `main` deploy through GitHub Actions.

## Portrait integrity

The original portrait is [`public/images/portrait-original.png`](public/images/portrait-original.png), preserved byte-for-byte (SHA-256 `1ca1dcc4cc4737df200092f1670a06ecbdfd6aa14832e32157b36a896f0ce282`). Responsive JPEG variants are used through `srcset`. Motion changes only layout and SVG overlays; the photograph is not regenerated or face-edited.

## Research and recognition

Research: *An Agentic AI Framework for Automated Literature Analysis and Potential Research-Gap Identification: A Case Study in Healthcare XAI* — accepted; publication is not claimed.

IIT Mandi Expecto 2024 fintech hackathon — Top 5.
