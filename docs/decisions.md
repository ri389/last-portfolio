# Technical decisions

Each entry: context, options considered, decision and why. Newest at the bottom.

---

## D1 — Same repository, `v2` branch

- **Context**: the old static site lives in this repo and Vercel deploys `main`, which currently serves a maintenance page.
- **Options**: new repository; `v2/` subfolder; branch `v2` in place.
- **Decision**: branch `v2`, the old site tagged `v1-static`. Vercel keeps its project and gives a preview per push; going live is a merge. History stays in one place.

## D2 — Next.js 16 App Router with Cache Components

- **Context**: brief asks for Next.js App Router + TypeScript strict. `create-next-app` now enables `cacheComponents` and `partialPrefetching`.
- **Decision**: keep both. Pages are static; only the API routes run per request (`connection()` in `/api/health`). Turbopack for dev and build.

## D3 — Content as typed TypeScript validated by Zod

- **Options**: JSON/YAML + loader; a headless CMS; TypeScript modules.
- **Decision**: TypeScript modules in `src/content/`, each parsed by a Zod schema at import. Type errors in the editor, runtime validation in tests and build, no CMS to run. Long-form case studies are MDX (`@next/mdx`, imported dynamically by slug).

## D4 — Case-study structure enforced by a test, not by components

- **Context**: every case study must follow the same structure, but writing it should stay plain MDX.
- **Decision**: required `##` headings, checked in order by a unit test. The page adds the typed header (status, role, stack, links) from `projects.ts`, so these facts are never duplicated in MDX.

## D5 — Animation stack: GSAP ScrollTrigger + Lenis

- **Options**: GSAP + Lenis (brief); drei `ScrollControls`; Framer Motion.
- **Decision**: Lenis for smooth scroll (native scroll position kept, so keyboard, anchors and screen readers still work), GSAP ScrollTrigger to map scroll progress to the camera timeline. drei `ScrollControls` uses its own scroll container, which breaks the "real HTML underneath" requirement.

## D6 — Tech logos from `simple-icons`

- **Decision**: render the `simple-icons` SVG paths inline (no extra requests), monochrome in the layer accent colour by default, brand colour on hover. Names are shown next to logos; logos are never altered or used to imply endorsement. Simple Icons is CC0, but each brand's own guidelines still apply — see `src/content/tech.ts` notes.

## D7 — Contact: Resend, in-memory rate limit

- **Options for rate limiting**: in-memory per instance; Upstash Redis; Vercel Firewall rules.
- **Decision**: in-memory sliding window (5 requests / 10 min / IP) behind a small interface. Serverless instances do not share memory, so this is a speed bump, not a guarantee; combined with the honeypot and Zod it is enough for a portfolio. Swap to Upstash by implementing the same interface if spam appears.
- Email via Resend (`RESEND_API_KEY`). Without a key, the route answers 503 with a clear message instead of pretending to succeed.

## D8 — Environment validated at startup

- **Decision**: `src/lib/env.ts` parses `process.env` with Zod; `instrumentation.ts` imports it in `register()`, so a misconfigured server fails at boot with a readable list of problems. `.env.example` documents every variable.

## D9 — Fast version is the default rendering, 3D is progressive enhancement

- **Decision**: `/` server-renders the same content as `/rapide` (as stacked panels). The 3D layer mounts only after a capability check passes; otherwise the page stays in its fast layout. `/rapide` is a dedicated route without any 3D code.

## D10 — Deployment: Vercel (recommended) vs own VPS in Docker

| | Vercel | VPS + Docker |
|---|---|---|
| Setup | already connected to the repo | server, reverse proxy, TLS, CI deploy to write |
| Cost | Hobby plan free (personal, non-commercial use) | ~4–6 €/month VPS |
| Next.js features | everything (OG images, ISR, image optimisation) at the edge | all work in `output: "standalone"`, served from one region |
| Previews | per branch, automatic | to build yourself |
| Observability | basic logs | full control; Vigie can live on the same box |
| Showcase value | low | high: shows infra skills (layer 04) |

- **Decision**: Vercel for the first online version (zero extra work, previews). Keep the app VPS-ready (`output: "standalone"`, Dockerfile) so moving to a VPS next to Vigie is a config change, not a rewrite.

## D11 — Only the logos in use are bundled

- **Context**: `import * as icons from "simple-icons"` in a client component shipped all 3,000+ logos (5.3 MB of JS) and cost ~250 ms of blocking time.
- **Decision**: `src/lib/brand-icons.ts` re-exports the logos the site uses, by name; a unit test checks every `tech.ts` entry is registered there. Adding a tech = one import + one content line.

## D12 — Lighthouse in CI: desktop profile, HTTPS audits skipped locally

- **Context**: CI serves the build on `http://localhost`; the HTTPS audits fail there by construction, never in production.
- **Decision**: `lighthouserc.json` skips `is-on-https` and `redirects-http`, runs 3 times per URL (`/rapide` and two case studies) and fails below 0.9 in any category. Desktop profile for now; a mobile run is added with the 3D step, where it matters most. Reports are uploaded as a CI artifact.

## D13 — OG images use the default font

- **Context**: `ImageResponse` needs font files to use Space Grotesk; fetching them at build time adds a network dependency.
- **Decision**: default sans-serif for now. To be revisited by bundling the TTF in `src/assets/fonts` if the cards need to match the site exactly.

## D14 — 3D runtime: R3F, staged loading, quality tiers

- **Lazy by construction**: `/` server-renders the full content. `JourneyEnhancer` decides on the client (`decideMode`, unit tested): no WebGL, reduced motion, Save-Data or a very weak device → the page stays in its readable layout; a toggle lets the visitor switch either way and the choice is remembered. Otherwise the scroll driver (Lenis + ScrollTrigger) and, when the browser is idle, the R3F canvas are imported.
- **Real progress**: the status pill moves through measured stages — module loaded (40 %), web fonts ready (60 %), WebGL context created (80 %), first frame rendered (100 %). No fake timer.
- **Quality**: three tiers set DPR range, antialiasing and particle counts; drei `PerformanceMonitor` drops a tier when the frame rate declines, `AdaptiveDpr` lowers resolution during movement.
- **Culling**: each scene declares its path range and is hidden (and stops animating) when the camera is away.
- **Lint**: `react-hooks/immutability` is off in `src/components/three/` only, because mutating three.js objects in `useFrame` is how R3F is meant to be used.
- **Accessibility**: inactive panels are only faded (still in the accessibility tree); focusing one moves the camera to its stop; in-page anchors (#projets, #contact) travel instead of jumping.
- **Particles on the GPU**: flows, pulses and LEDs move in vertex shaders that read the camera path from a float texture; the CPU only updates a `time` uniform.
- **Depth gauge**: shows distance travelled along the path (0 → 2 400 m), so it keeps growing in the flat bottom corridor.

## D15 — Real 404 for unknown case studies

- **Context**: with Cache Components, the first visit to a slug not returned by `generateStaticParams` streams the prerendered shell with a `200`; `notFound()` then only adds `noindex` (a "soft 404"). Later visits get the cached 404, so the bug only showed on a fresh server.
- **Options**: accept the soft 404 (Next's documented default); `ensureStatic`; check the slug in Proxy before rendering.
- **Decision**: `src/proxy.ts`, limited to `/projets/:slug`, rewrites unknown slugs to an unmatched path so Next serves `not-found.tsx` with a `404`. The check is an in-memory list lookup. `notFound()` stays in the page as a second guard.

## D16 — 3D project panels are decorative

- **Context**: the brief asks for a 3D panel per project and floating tech logos.
- **Decision**: each project stop shows a canvas-drawn panel (name, status, tagline) and the layer's official logos, placed in the camera's view: right of the HTML panel on desktop, in the strip above it on portrait screens. The canvas sits under the HTML and is `aria-hidden`, so the real, keyboard-reachable link stays the HTML "Lire l'étude de cas". Logos too dark for the background (Next.js, Three.js) are drawn monochrome in the ink colour, which their guidelines allow.

## D17 — Mobile performance: measured in CI, smaller client validator

- **Context**: a local mobile Lighthouse run (Moto G emulation, 4× CPU) scored 0.7–0.8 on `/rapide` and case studies. Local runs are unreliable on the dev machine: an antivirus injects a 190 KB render-blocking script, and scores swing ±0.1 between runs. Observed LCP equals FCP (~0.6 s); the simulated LCP (3.7 s) comes from Lantern counting async JS.
- **Decisions**:
  - Content and contact schemas use `zod/mini` (the client validator chunk drops from ~107 KB to ~63 KB raw). Server-only env validation keeps full `zod`.
  - A software WebGL renderer (SwiftShader, llvmpipe) counts as a weak device → fast version by default; the toggle can still force the 3D.
  - CI adds a mobile Lighthouse pass (`lighthouserc.mobile.json`: `/`, `/rapide`, a case study). Every category blocks below 0.9. First clean CI run (Ubuntu runner): performance 0.94–0.95 on `/` (fast layout, software WebGL), 0.97–0.98 on a case study, 0.96–0.99 on `/rapide`; 1.0 elsewhere. Desktop: 1.0 everywhere.

## D18 — The URL decides the mode

- **Context**: the "Version rapide" toggle switched `/` to the fast layout in place and remembered it, while `/rapide` was a separate page. The browser history did not match what was shown: Back from `/` could land on `/rapide`, and Back after toggling left the page instead of returning to the 3D. Back from a case study also restarted the camera at the surface.
- **Decision**: `/` is the immersive home, `/rapide` the fast version; switching is a link, so Back and Forward follow the mode. The automatic fallback on weak devices still happens in place on `/`, with a "Version immersive" button that remembers the choice. `/rapide` shows a "Version immersive" link when the browser can run the 3D. Returning to `/#projets` or `/#contact` jumps the camera to that stop.

## D19 — Several projects per layer

- **Context**: a fifth project (Scan Reader, Android app) arrived while each layer pointed to exactly one project.
- **Decision**: a project's own `layer` field decides where it appears; `projectsByLayer()` replaces the layer → slug link, so adding a project never touches `layers.ts`. Scan Reader sits on the frontend layer (a mobile UI is what the user sees and touches). With several projects at a stop, the cards are compact (name, status, two-line tagline, link) and sit side by side in the 3D panel on desktop; the 3D panels stack on desktop and line up on portrait screens. The fast version and case studies list them in content order.

## D20 — Project content drawn from the repositories

- **Context**: descriptions, stacks and case studies were placeholders. The planned "Suivi de livraisons" project has no repository.
- **Decision**: every project text is written from its repository (README, decision log, routes, commit history), and "À compléter" remains only for facts no repository holds: user counts, launch dates, volumes. "Suivi de livraisons" is replaced on the api layer by the Mobile Money transfer API (`transferts-mobile-money`), a real client project: the client is not named and the private repository and docs site are not linked. Roles stay neutral where the repository does not say whether the work was personal or for a client. Vigie's screenshots come from its public repository, cropped to the useful part. Tech badges add what the projects use (Fastify, NestJS, Prisma, Drizzle, Redis, Caddy).
