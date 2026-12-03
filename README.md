# Vriddhi Kakkar — AI & Software Engineer

A personal engineering portfolio shaped like a small editorial publication. It pairs a warm charcoal and stone palette with a restrained serif/sans system, the supplied portrait, verified project evidence, and recruiter-first information.

**[Visit the portfolio](https://vriddhi05.github.io/)** · **[Open the résumé](https://vriddhi05.github.io/resume.html)** · **[GitHub](https://github.com/Vriddhi05)** · **[LinkedIn](https://www.linkedin.com/in/vriddhi-kakkar-5bb60729b/)**

## Design and experience

- A split-tone, full-bleed portrait composition with oversized editorial typography. The original portrait is unchanged; movement is a subtle CSS translation on desktop and is disabled on touch and reduced-motion preferences.
- A 30-second recruiter brief near the opening, with education, research status, recognition, role focus, and a one-click résumé route.
- Six full-width featured case studies, with actual local screenshots from the GPU Dashboard and SiliconIQ repositories. The screenshots are captioned as synthetic/demo evidence. Other studies show their verified architecture and trade-offs without fabricated product imagery.
- A searchable archive of ten verified public repositories and accessible case-study dialogs.
- Small, labeled local demonstrations for a synthetic GPU workload, an explicit what-if formula, an evidence-review walkthrough, a PatchPilot investigation process, and the literature analysis pipeline.
- An interactive capability index links each area to a representative project.
- Responsive navigation, keyboard-visible focus, semantic landmarks, contrast-conscious colors, and reduced-motion support.

## Featured work

| Project | Focus | Evidence boundary |
| --- | --- | --- |
| [PatchPilot](https://github.com/Vriddhi05/PatchPilot) | Isolated failure reproduction, traceback localization, reviewed diffs, and targeted/regression validation | Local debugging tool; the original project remains untouched |
| [SiliconIQ](https://github.com/Vriddhi05/SiliconIQ) | GPU evidence review, heuristic health, synthetic remaining-life experiments, and lifecycle decisions | Synthetic fleet; predictive validity on real devices is not established |
| [GPU Health Review Dashboard](https://github.com/Vriddhi05/GPU) | Synthetic telemetry, source-linked anomaly review, and CSV export | No physical device polling |
| [Revio AI](https://github.com/Vriddhi05/revio-ai) | Tenant-scoped review analysis, policy retrieval, and human-reviewed responses | Assessment demo; public API/database status is unverified |
| [ModelOps Sentinel](https://github.com/Vriddhi05/ModelOps-Sentinel-) | Versioned inference, prediction audit, and reference-profile drift checks | Iris dataset demonstration, not a production classifier |
| [Agentic Literature Analysis](https://github.com/Vriddhi05/agentic-literature-analysis) | Semantic analysis, source-linked summaries, citation checks, and reports | Suggested research gaps remain hypotheses |

The archive also contains the RBAC MERN capstone, React Portfolio State Lab, Theme Switching Dashboard, and React & Vite Deployment Lab. See the [repository audit](docs/project-inventory.md) for inclusion criteria and exclusions.

## Visual review

The Playwright suite captures the first viewport at 320, 360, 375, 390, 768, 1024, 1440, and 1920 pixels wide.

| Desktop · 1440 × 900 | Mobile · 390 × 844 |
| --- | --- |
| ![Portfolio at 1440 by 900](docs/screenshots/1440x900.jpg) | ![Portfolio at 390 by 844](docs/screenshots/390x844.jpg) |

All viewport captures are in [docs/screenshots](docs/screenshots/README.md). The screenshots are actual browser captures, not product mockups.

## Run locally

Requires Node.js 22 and npm.

```powershell
npm ci
npm run lint
npm run check
npm run build
npx playwright install chromium
npm run test:e2e
npm run serve
```

Open <http://127.0.0.1:4173/>. The browser suite checks page loading and asset requests, image dimensions, project counts, responsive overflow, mobile navigation, archive filtering, case-study dialogs, keyboard focus, reduced motion, the GPU and lifecycle controls, and the research pipeline explorer.

The GitHub Actions Pages workflow runs lint, structure and asset checks, the static build, and Playwright before deployment.

## Source layout

```text
index.html                 Homepage and semantic content
resume.html                Print-ready, factual résumé
styles.css                 Editorial visual system and responsive layouts
data/projects.js           Reviewed project claims and boundaries
scripts/main.js             Page lifecycle and navigation
scripts/motion.js           Optional low-amplitude portrait translation
scripts/projects.js         Featured studies, archive, and dialogs
scripts/lab.js              Browser-only, labeled demonstrations
scripts/check-site.mjs      Assets, content, project, and portrait integrity
scripts/lint-site.mjs       JavaScript syntax and design guard checks
tests/portfolio.spec.js     Responsive, interaction, and accessibility checks
public/images/              Portrait and local project evidence images
```

## Portrait and privacy

The original supplied photo is [`public/images/portrait-original.png`](public/images/portrait-original.png) and retains its source SHA-256 `1ca1dcc4cc4737df200092f1670a06ecbdfd6aa14832e32157b36a896f0ce282`. Responsive JPEG variants were derived without face editing. A browser worker removes the neutral backdrop through an alpha mask while preserving the source; the unmodified photo remains the fallback. Motion shifts only the image container. Facial features are not animated, reconstructed, or retouched.

This static portfolio uses no analytics, advertising, cookies, accounts, or contact form. GitHub Pages may process standard request logs to serve the site. Interactive demos run locally in the visitor’s browser and do not send data to a server.

## Verified profile details

B.E. Computer Science (AI & ML), Chandigarh University, expected 2027. Research paper accepted; publication is not claimed. Top 5 at IIT Mandi Expecto 2024 fintech hackathon. The portfolio does not claim employment history or production results that are absent from the public project evidence.
