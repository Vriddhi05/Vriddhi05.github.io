# Portfolio architecture

The portfolio remains a static GitHub Pages site. There is no application server, runtime database, framework hydration, or build-time asset transformation. `npm run build` assembles an allowlist into `dist/`; browser interactions use native JavaScript modules.

## Source layout

| Path | Responsibility |
| --- | --- |
| `index.html` | Semantic sections, navigation, accessible controls, portrait references, and dialogs |
| `styles.css` | Editorial layout, responsive behavior, perspective atlas, SVG filter presentation, reduced-motion rules |
| `data/projects.js` | Central project descriptions, architecture, decisions, checks, and limitations |
| `scripts/main.js` | Composes modules and owns the page lifecycle/AbortController |
| `scripts/motion.js` | Portrait sampling, pointer parallax, liquid filter intensity, reveal observers, scroll transforms |
| `scripts/projects.js` | Data-driven featured cards, archive search/category filters, case-study dialog and view transitions |
| `scripts/atlas.js` | Perspective project navigation, pointer capture after drag threshold, inertial scrolling, keyboard controls |
| `scripts/lab.js` | Simulated GPU grid, timed evidence workflow, capability graph, pointer/touch/keyboard window movement |
| `scripts/magnetic.js` | Pointer-responsive magnetic links and controls |
| `scripts/check-site.mjs` | Asset/anchor/metadata validation and original portrait hash assertion |
| `scripts/build-site.mjs` | Copies the static allowlist to `dist/` |
| `scripts/serve-site.mjs` | Local preview server with path containment and explicit MIME types |
| `tests/portfolio.spec.js` | Responsive captures, browser checks, interaction workflows, mobile touch and local performance record |
| `.github/workflows/pages.yml` | Build, test, upload static artifact, and deploy to Pages |

## Interaction lifecycle

`main.js` passes one `AbortSignal` and one reduced-motion media query to interaction modules. Event listeners use the signal, the `pagehide` handler aborts listeners, and modules disconnect observers/animation frames/timers through returned cleanup functions. The portrait reconstructs from canvas samples of the same loaded image and removes the point layer after the reveal; it does not create replacement face pixels. The SVG displacement filter changes only at pointer positions and is disabled for reduced-motion users.

The atlas delays pointer capture until the drag crosses a movement threshold. This preserves ordinary card clicks. Once a drag is established, velocity decays per animation frame. The same rail is keyboard navigable and has previous/next controls. Case-study content is created with text nodes from reviewed static metadata; the View Transition API animates into a native `<dialog>` when supported, and the dialog has an Escape and close-button path.

The GPU and workflow sections are demonstrations. They use no network calls, GPU device API, AI model, telemetry store, or inference service. The labels explicitly say synthetic. The draggable windows support mouse, touch, and arrow-key adjustment, with motion bounds relative to the lab canvas.

## Static publishing

The build script removes and recreates the local `dist/`, then copies only `index.html`, `styles.css`, metadata, scripts, favicon/crawl files, and `public/` images. GitHub Actions validates source, builds this output, installs Chromium, runs the Playwright suite against the built artifact, uploads `dist/`, then deploys it to the `github-pages` environment. The source repository itself is not copied wholesale to the public Pages artifact.

Plain JavaScript modules are intentional: the site does not need a transpilation or runtime framework to ship. Data and interactions are split by responsibility and exercised through automated browser tests, while the static build remains inspectable.
