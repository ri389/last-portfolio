# Plan — portfolio v2 « descente dans la stack »

Reference prototype: [`docs/prototype/index.html`](prototype/index.html) (concept, mood, palette, type, scenes).
Technical decisions and their rationale: [`docs/decisions.md`](decisions.md).

## 1. Goals

1. **Immersive**: a continuous 3D descent through six layers (surface → frontend → api → data → infra → bottom), driven by scroll.
2. **Recruiter in 30 s**: name, title, city, Projects / CV / Contact usable before any 3D loads, and a complete fast version (`/rapide`).

The 3D is decoration on top of real, semantic HTML. Everything a recruiter needs exists without WebGL.

## 2. Architecture

```
src/
  app/
    layout.tsx              root layout: fonts, header, JSON-LD Person, metadata defaults
    page.tsx                "/" immersive journey (HTML panels + lazy 3D canvas)
    rapide/page.tsx         "/rapide" fast version (server-rendered, no 3D)
    projets/[slug]/page.tsx case study (MDX body + typed header)
    api/contact/route.ts    POST: Zod validation, honeypot, rate limit, Resend
    api/health/route.ts     GET: status for Vigie
    opengraph-image.tsx     generated OG images (also per case study)
    sitemap.ts, robots.ts
  content/                  ALL content, typed, no JSX
    schema.ts               Zod schemas + inferred types
    profile.ts              identity, links, availability
    layers.ts               the six layers (copy, accents, project per layer)
    projects.ts             projects (status, stack, links, layer)
    tech.ts                 tech badges per layer (simple-icons slugs)
    case-studies/*.mdx      one MDX file per project
  i18n/                     UI strings per locale (fr now, en later)
  design/tokens.ts          colours, fonts, layer palette (single source)
  components/
    ui/                     2D components (Header, Button, StatusBadge, TechBadge, ContactForm…)
    sections/               fast-version sections
    journey/                immersive page: panels, depth gauge, capability check, loader
    three/                  R3F: Experience, CameraRig, path, one file per scene
  lib/                      env, rate limit, contact schema, mailer, seo helpers
tests/ (unit, Vitest)   e2e/ (Playwright)
```

### Content model
- `content/schema.ts` defines `Profile`, `Layer`, `Project`, `TechBadge` with Zod. Content files export plain objects passed through `schema.parse` at module load: a bad edit fails the build and the unit tests, never the visitor.
- Adding a project = add an entry in `projects.ts` + an MDX file in `case-studies/`. No component changes.
- Case studies share one structure. The page renders the typed header (title, status, role, stack, links) and the MDX body; a unit test checks that every MDX file contains the required sections, in order: Problème, Mon rôle, Stack, Architecture, Choix techniques, Résultat, Captures.
- i18n: content and UI strings are keyed by locale (`fr`). Routes are unprefixed for the default locale; adding English means adding `en` dictionaries and a `[locale]` segment, not rewriting components.

### Rendering
- Static by default (Cache Components on). `/api/health` and `/api/contact` run at request time.
- `/` ships its HTML panels in the initial response. The 3D canvas is a client component loaded with `next/dynamic({ ssr: false })` after first paint, behind a capability check.

## 3. 3D performance strategy

- **Lazy**: the 3D bundle (three, R3F, drei, GSAP, Lenis) is not in the first-load JS. It is imported after the page is interactive (`requestIdleCallback`), with a real progress indicator (drei `useProgress` + font/texture readiness).
- **Capability gate** (`lib/capabilities.ts`): no WebGL, `prefers-reduced-motion`, `saveData`, low `deviceMemory` / `hardwareConcurrency`, or a failed WebGL context → the fast layout is used. The user can always toggle manually.
- **Adaptive quality**: three tiers (high / medium / low) choose particle counts, DPR cap, antialiasing and post-effects. drei `PerformanceMonitor` lowers the tier at runtime if FPS drops; `AdaptiveDpr` handles resolution.
- **Cheap geometry**: no heavy models. Scenes are procedural lines, points and instanced meshes (one draw call per family). Text textures are drawn once on canvas. If photos/textures are added, they are KTX2/WebP-compressed and sized to need.
- **Frame budget**: only scenes near the camera animate (`visible` toggled by distance along the path); `frameloop="demand"` when the tab is hidden.
- **Shaders** where they pay off: portal glow, hologram scanlines on the photo, data pulses along edges (GPU-side, no per-frame buffer writes).

## 4. Steps

Each step: tests green → one clear commit → short summary.

| # | Step | Delivers |
|---|------|----------|
| 0 | Foundations | plan, decisions, tooling (TS strict, ESLint, Vitest, Playwright), tokens, env validation |
| 1 | Content | typed content files with real data, schemas, unit tests |
| 2 | Fast version | header, `/rapide`, `/` (HTML panels), tech badges, CV, a11y |
| 3 | Contact | `/api/contact` (Zod, honeypot, rate limit, Resend), client form, tests |
| 4 | Case studies | `/projets/[slug]` with MDX, architecture diagram component |
| 5 | SEO & ops | metadata, OG images, sitemap, robots, JSON-LD, `/api/health`, CI (lint, types, tests, build, Lighthouse) |
| — | **First online version** (needs your go: production deploy) | |
| 6 | 3D shell | lazy canvas, capability gate, loader, camera path, scroll (GSAP + Lenis), depth gauge sync, colour drift |
| 7–12 | Scenes | 00 surface (screen + hologram), 01 frontend, 02 api, 03 data, 04 infra, 05 bottom (wall + contact) — one per commit |
| 13 | Polish | project panels in 3D, tech badges in 3D, mobile tuning, Lighthouse pass |

**Status (2026-12-12)**: steps 0–13 done on `v2`, CI green (desktop and mobile Lighthouse ≥ 0.94). Waiting on: public email, LinkedIn URL, Resend key and recipient, production domain, real project and case-study content, and the go for the production deploy (merge `v2` → `main`).

## 5. Branching and deployment

- Work happens on branch `v2`. `main` keeps serving the maintenance page. The old static site is tagged `v1-static`.
- Vercel builds a preview for every push to `v2` (private, behind Vercel login).
- Going live = merge `v2` into `main` (the maintenance `vercel.json` disappears with it) and set the Vercel project's framework preset to **Next.js**. That is a production deployment: it waits for your go.
