# Handoff prompt — DinoAuth Hero Redesign

## What is being done
Redesign ONLY the hero section of the DinoAuth landing page. Everything else (features, benefits, reviews, get-started band, header, footer, routing, auth pages, backend/API) must remain untouched.

## Critical codebase facts
- Active entry: `src/app/App.tsx` → `src/features/landing/pages/HomePage.tsx` + `HomePage.css`.
- Original brand palette lives in `HomePage.css`:
  - light (default): `--din-paper: #f2f5ff`, `--din-surface: #fff`, `--din-ink: #16213a`, `--din-cobalt: #3659ff`, `--din-citrus: #d9f36a`, `--din-line: #cbd5ef`
  - dark: `--din-paper: #10162a`, `--din-surface: #18213a`, `--din-surface-muted: #252f4c`, `--din-ink: #eef1ff`, `--din-cobalt: #a7b5ff`, `--din-cobalt-fill: #3659ff`, `--din-citrus: #d9f36a`, `--din-muted: #b7c0d9`, `--din-line: #3a4563`
- Font: `@fontsource-variable/space-grotesk` (Space Grotesk Variable); mono = system monospace stack.
- Logo: `src/shared/components/DinoAuthMark.tsx` reads `--din-cobalt` and `--din-paper`.
- There are many UNTRACKED leftover files from a previous (rejected) redesign: `src/features/landing/components/*`, `src/features/landing/motion/*`, `src/features/landing/styles/landing.css`, `src/features/landing/pages/DocsPage*`, `OidcFlowDemo*`, `oidcDemoData.ts`, `tests/App.test.tsx`, `tests/DocsPage.test.tsx`, `tests/DemoData.test.ts`. They are NOT imported by the active app. **Leave them untouched.**
- GSAP 3.15.1 and `@gsap/react` 2.1.2 are present in `node_modules` but were missing from `package.json`; add them as dependencies when using GSAP.
- `tests/App.test.tsx` is stale from the rejected redesign and expects the old dark shell/copy; it fails by design and must NOT be "fixed" by changing the hero back.

## Confirmed design direction
- Dark hero band using the ORIGINAL dark-mode brand tokens (not `#070a12`). Light sections below stay light.
- Left column (concise only): badge `OPEN SOURCE IDENTITY PROVIDER`, H1 `One identity.` / `Every application.`, description `Authentication infrastructure for developers. Securely connect your applications with DinoAuth.`, CTAs `Get Started` (`/sign-up`) and `Documentation` (`/docs`).
- Right column: one asymmetric, layered OIDC product visualization (not a grid of equal cards):
  - Client application panel (`app.acme.example`, Authorization request, Requesting → Authenticated)
  - Dominant central DinoAuth Identity Provider panel (DinoAuthMark, OIDC PROVIDER, live status, compact activity rows, progress segments)
  - Authentication flow rail (Client App → DinoAuth → Auth Code → Tokens, SVG path + traveling pulses)
  - Token panel (ID Token · JWT, Access Token · JWT, RS256 · signed, Token issued — masked only, no credentials)
  - Connection status indicators (Request received, Authentication completed, Client connected)
  - All hosts use `.example`; purely visual simulation, zero network calls.
- GSAP: `useGSAP` scoped to hero root, `gsap.matchMedia()` for `prefers-reduced-motion`, `gsap.timeline()` for once-only entrance and natural looping auth sequence; pause when offscreen or tab hidden; no layout-shifting animation properties.
- Mobile: dedicated vertical reflow (client → DinoAuth → tokens → compact flow rail), not a shrunken desktop canvas; no horizontal overflow at 320/390.

## Implementation files
- New: `src/features/landing/components/HeroStage.tsx` and `HeroStage.css` (self-contained hero section + GSAP).
- Edited: `src/features/landing/pages/HomePage.tsx` (replace hero `<section>` with `<HeroStage />`), `HomePage.css` (only `.hero-section` rules), `package.json` (GSAP deps).
- Tracking: `progress.md` (update as you go), this file (`AGENT_PROMPT.md`).

## Verification
- `bun run typecheck`, `bun run build`, headless Chrome screenshots at 1440 / 1024 / 768 / 390 using `google-chrome --headless` or the skill's `scripts/shoot.mjs`, plus DOM state checks for the GSAP sequence and reduced motion.
- Do not modify backend, auth logic, API integrations, routing, navbar, footer or documentation pages.
