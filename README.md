# Daril ARALE — portfolio

Portfolio of a fullstack developer, built as a **descent through the stack**: the visitor scrolls and the camera dives through the layers of an application (surface, frontend, API, data, infra) down to the contact wall. A complete, fast, accessible version exists underneath and is served on its own at `/rapide`.

- Concept and reference prototype: [`docs/prototype/index.html`](docs/prototype/index.html)
- Architecture, content model, performance strategy and steps: [`docs/plan.md`](docs/plan.md)
- Every important technical choice, with its reasons: [`docs/decisions.md`](docs/decisions.md)

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript strict · Tailwind CSS 4 · MDX · Zod · Resend · React Three Fiber + drei · GSAP + Lenis · Vitest · Playwright · GitHub Actions · Lighthouse CI

## Getting started

Requirements: Node.js 22+, pnpm 9.

```bash
pnpm install
cp .env.example .env.local   # fill in what you need, see below
pnpm dev                      # http://localhost:3000
```

### Environment

All variables are documented in [`.env.example`](.env.example) and validated at startup (`src/lib/env.ts`): a wrong value stops the server with a readable message.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | in production | canonical URL for metadata, sitemap, OG images |
| `RESEND_API_KEY` | for the contact form | Resend API key |
| `CONTACT_TO_EMAIL` | for the contact form | inbox receiving messages |
| `CONTACT_FROM_EMAIL` | optional | sender, on a domain verified in Resend |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | optional | contact rate limit per IP |

Without the Resend variables the form still validates, then answers *service unavailable* (503) instead of pretending to send.

## Editing the content

All content lives in [`src/content/`](src/content), separate from the components, and is validated by Zod schemas ([`schema.ts`](src/content/schema.ts)):

| File | Content |
|---|---|
| `profile.ts` | identity, title, city, availability, links, CV, photo |
| `projects.ts` | projects: layer, status (`live`, `in-progress`, `upcoming`), role, stack, links |
| `layers.ts` | the six layers of the descent and their copy |
| `tech.ts` | tech badges per layer |
| `case-studies/<slug>.mdx` | one case study per project |

**Add a project**: add an entry to `projects.ts`, then `case-studies/<slug>.mdx` with the required sections in this order: *Le problème, Mon rôle, Stack, Architecture, Choix techniques, Résultat, Captures, Liens*. `<Role />`, `<Stack />` and `<Links />` are filled from `projects.ts`; `<ArchitectureDiagram />` and `<Gallery />` are available. A unit test checks the structure.

**Add a tech badge**: import its logo in [`src/lib/brand-icons.ts`](src/lib/brand-icons.ts), then add a line to `tech.ts`.

UI strings are in [`src/i18n/fr.ts`](src/i18n/fr.ts); the structure is ready for an English dictionary.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | development server |
| `pnpm build` / `pnpm start` | production build / server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | route types + `tsc --noEmit` |
| `pnpm test` | unit tests (Vitest) |
| `pnpm test:e2e` | end-to-end tests (Playwright, desktop + mobile; needs `pnpm build` first) |
| `pnpm check` | lint + types + unit tests |

## Routes

| Route | |
|---|---|
| `/` | home (immersive journey, fast layout fallback) |
| `/rapide` | fast version: summary, projects, tech, CV, contact |
| `/projets/[slug]` | case study |
| `/api/contact` | `POST` contact form |
| `/api/health` | health check for monitoring (Vigie) |

Unknown `/projets/*` slugs are answered with a real `404` by [`src/proxy.ts`](src/proxy.ts) (see D15).

## 3D journey

One scene per layer in [`src/components/three/scenes/`](src/components/three/scenes/), all following the camera path in [`path.ts`](src/components/three/path.ts). The canvas loads after the HTML is interactive and is skipped on reduced motion, Save-Data, missing or software-only WebGL and very weak devices; the "Version immersive" / "Version rapide" toggle overrides the automatic choice and is remembered. Project panels and tech logos in 3D read the same content files as the HTML. Details in [`docs/decisions.md`](docs/decisions.md) (D14, D16, D17).

## CI and deployment

GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs lint, types, unit tests and build, then the Playwright suite and Lighthouse: desktop (every category must stay at 0.9 or above) and mobile (accessibility, best practices and SEO blocking at 0.9, performance reported as a warning for now).

Headless browsers render WebGL in software, so the 3D e2e tests ask for the immersive mode explicitly (see `e2e/journey.spec.ts`).

Deployment options are compared in [`docs/decisions.md`](docs/decisions.md) (D10). The site runs on Vercel as is; the [`Dockerfile`](Dockerfile) builds a standalone image for a VPS:

```bash
docker build -t portfolio --build-arg NEXT_PUBLIC_SITE_URL=https://example.com .
docker run -p 3000:3000 --env-file .env.local portfolio
```
