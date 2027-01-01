# DinoAuth Hero Redesign — Progress

## Goal
Redesign ONLY the landing hero section of DinoAuth: asymmetric split with concise messaging on the left and a layered, animated OIDC product visualization on the right. Preserve the original brand palette (dark mode tokens from `HomePage.css`), leave all other sections, navbar, footer, routing and auth untouched.

## Decisions (confirmed)
- Theme base: dark hero using original brand tokens (`#10162a`, `#18213a`, `#3659ff` / `#a7b5ff`, `#d9f36a`, Space Grotesk).
- CTAs: `Get Started` → `/sign-up`, `Documentation` → `/docs`.
- Untracked leftovers from previous redesign: leave untouched.
- Demo identifiers: illustrative `.example` stand-ins, no real API calls or credentials.
- GSAP via installed `gsap@3.15.1` + `@gsap/react@2.1.2` (add to `package.json`).

## Steps
- [x] 1. Create `progress.md` and `AGENT_PROMPT.md`
- [x] 2. Add GSAP dependencies to `package.json` (`gsap@^3.15.1`, `@gsap/react@^2.1.2`; lockfile updated)
- [x] 3. Build `HeroStage.tsx` layout (messaging + layered OIDC visual)
- [x] 4. Style `HeroStage.css` + scoped hero band in `HomePage.css`, wire into `HomePage.tsx`
- [x] 5. Integrate GSAP entrance + looping authentication timeline, reduced motion, responsive behavior
- [x] 6. Verify typecheck, build, screenshots (1440 / 1024 / 768 / 390) and animation states
- [x] 7. Final quality review and report

## Results
- `bun run typecheck` — pass
- `bun run build` — pass
- Visual review at 1440, 1024, 768, 390 — pass (refined client label clipping, flow-line alignment, progress bar visibility, early-frame density)
- CDP animation checks — request pulse → auth code → tokens → authenticated → connected → smooth reset; reduced motion shows final state statically and hides pause control; zero console errors; zero horizontal overflow at 320–1440
- `bun run test` — 13 pass, 6 fail; all 6 failures are in stale untracked tests from the rejected redesign (`tests/App.test.tsx` ×5, `tests/DocsPage.test.tsx` ×1), left untouched as decided

## Feedback round (viewport 1229×553)
- [x] Keep visualization beside the hero copy at 1229px (stack breakpoint moved from 1240px → 980px; proportional `cqw` canvas scales cleanly).
- [x] Hero now follows the site's light/dark theme toggle: light palette by default (`#f2f5ff`, `#fff`, `#16213a`, `#3659ff`, citrus badge) and original dark tokens when toggled.
- [x] Removed background gradients (radial light, radial grid mask, aura glow, panel linear-gradients, progress gradient) — flat surfaces only.
- [x] Shifted the client panel left / narrowed it so it no longer overlaps the DinoAuth IdP header; status states now overlap in one grid cell so `Authenticated` never clips.
- Verified at 1229×553, 1440×900, 390×844 in both light and dark themes; reduced motion, pause toggle, no console errors, no horizontal overflow.

## Feedback round 2 (/#features, viewport 1229×553)
- [x] Centered the client `Requesting` / `Authenticated` status inside the client panel.
- [x] Removed the pause button and user playback control entirely (offscreen/tab-hidden pausing retained).
- [x] Removed the hero's bottom border and added a blurred, mask-faded bottom dissolve (`.hero-stage__blend`) that merges seamlessly into the next section's ground in both themes.
- [x] Badge now reads `v1.0 is live` in the original release-badge style.
- [x] Description is split into two explicit lines so "Securely connect your applications with DinoAuth." starts on its own line.
- [x] Added a GSAP-driven fluid pill in the site nav that morphs position and width smoothly between hovered/focused items (`HomePage.tsx` / `HomePage.css` nav only).
- [x] Fixed progress bar glitch: removed `autoAlpha`/visibility toggling on the fill so only `scaleX` animates cleanly from 0 → 1 → 0.
- [x] Token panel border now stays neutral until token exchange, when `.hv-tokens--issued` applies the signal border and subtle glow.
- Verified via CDP + screenshots (1440, 1229, 390, light/dark, reduced motion): zero console errors, zero overflow, exact nav pill alignment, centered status, conditional token glow, smooth progress.

## Feedback round 3 (/#features, viewport 1229×553)
- Diagnose glitches: `strokeDashoffset` with full-period `stroke-dasharray` + `autoAlpha` hiding before travel finished caused the wire/rail pulses to snap and wrap.
- [x] Replaced all dash pulses with GSAP `MotionPathPlugin` traveling dots that complete their path before fading out; verified dot positions move continuously along request, rail, and exchange paths.
- [x] Progress bar replaced with four short segments lighting cumulatively (`a`, `a→b`, `a→b→c`, `a→b→c→d`) via class toggles — no transform/opacity conflict, cleared together at loop end.
- [x] Flow rail now reveals steps progressively in sync with the traveling pulse and progressive line draw (`strokeDashoffset` 1→0 on a solid line).
- [x] Nav bar redesigned to minimal links with a 2px cobalt underline that draws on first hover and slides fluidly between hovered/focused items (chosen direction).
- Verified via CDP + screenshots (1440, 1229, 553, 390, 320; light/dark; reduced motion): zero console errors, zero overflow, cumulative segment/step counts, exact underline alignment.

## Feedback round 4 (/#features, viewport 1229×553)
- [x] Flow rail labels now appear crisply in exact sequence (hidden until their beat, then a 220ms rise/fade reveal — no dimmed/blurred placeholder text). Four progress segments also appear one by one in strict sync: Client App → DinoAuth → Auth Code → Tokens.
- [x] Reverted nav to the bordered box highlight and added a pronounced, direction-aware jelly wobble (~22% squash/stretch, skew in travel direction, `elastic.out(1, 0.28)` settle).
- [x] Colored only the word `identity` in green matching the `v1.0 is live` badge (citrus `#d9f36a` on dark, readable forest `#357a18` on light).
- Verified via CDP: sequential visibility arrays `[T,T,F,F] → [T,T,T,F] → [T,T,T,T]` for labels and segments, mid-jiggle transform `matrix(1.22, 0, -0.166, 0.78, …)` settling to exact item bounds, reduced motion complete state, zero console errors, zero overflow 320–1440.

## Feedback round 5 (/#features, viewport 1229×553)
- [x] Flow rail now progresses dot → line → dot → line → dot → line → dot: each of the three `.hv-flow__fill` legs (aligned to the four measured dot x-positions) draws smoothly from 100 → 0 with the traveling pulse riding it, and the next node + IdP progress segment light only when the line reaches them (`0.15 Client App`, `1.15 DinoAuth`, `2.18 Auth Code`, `3.15 Tokens`). Raised `pathLength` to 100 to avoid GSAP integer rounding snapping the line on mid-leg.
- [x] `.hv-flow__node.is-on i` now fills solid cobalt (signal green on the final node) so each dot visibly lights in sequence.
- [x] `identity` uses brand citrus `#d9f36a` in both light and dark themes (per user choice; noted low contrast on the light ground).
- [x] Client browser chrome dots are red `#ff5f57`, yellow `#febc2e`, green `#28c840` with a subtle inset edge in both themes.
- [x] Redesigned header theme toggle as a circular morphing sun/moon button (user-chosen direction): exact user-supplied Lucide `sun` and `moon` SVG icons (`24×24`, `stroke-width="2"`) cross-rotate and scale inside a subtle warm amber / cool cobalt theme-tinted ring; hover glow, hover border and hover/press scale removed; reduced-motion and keyboard focus preserved.
- [x] Centered the `v1.0 is live` badge exactly over the `One identity.` headline line: a `ResizeObserver` measures that line's rendered width into `--hv-first-line-w`, and `.hv-badge-row` centers the badge within it (adapts to breakpoints and font load).
- Verified via CDP + screenshots (1440/1229/390, light/dark, reduced motion): exact dot/line sequencing, no overflow, zero console errors; `bun run typecheck` and `bun run build` pass.

## Notes / findings
- Active app: `App.tsx` → `HomePage.tsx` (original light-first theme with dark toggle).
- Untracked previous-redesign files (`HeroSection.tsx`, `IdentityNetwork.tsx`, `landing.css`, `OidcFlowDemo*`, `tests/App.test.tsx`) are NOT wired into the active app and are left untouched.
- `tests/App.test.tsx` is stale (asserts the previous redesign's shell/copy) and will fail; deliberately not edited per decision.

## Follow-up — shared persisted theme (user request)
- [x] Added `src/shared/theme/ThemeProvider.tsx` (`dinoauth-theme` in `localStorage`, root `data-theme`, `theme-color` meta, cross-tab `storage` sync, SSR-safe default light).
- [x] Wrapped `RouterProvider` in `ThemeProvider` in `src/main.tsx`; replaced per-page `useState('light')` in `HomePage`, `AuthPage`, `ForgotPasswordPage`, `ResetPasswordPage` with `useTheme()`.
- [x] Added dark tokens to `VerifyEmailPage.css` and wired `data-theme` on `VerifyEmailPage`; added `:root[data-theme="dark"]` overrides in `global.css` so the document, 404 route and global tokens follow the active theme.
- [x] Added `tests/Theme.test.tsx` (SSR/provider coverage).
- Verified: `bun run typecheck` pass, `bun run test` 27 pass / 0 fail, `bun run build` pass; CDP cross-page theme QA 14/14 (landing → sign-in dark retention, toggles on every page, full reloads, 404, mobile, zero console/page errors).
- [x] Fixed white flash on dark-mode "Log in" click: the landing header's log-in button and wordmarks were raw `<a href>` links causing a full document reload; switched them to React Router `<Link>` (`HomePage.tsx`) and added a pre-paint theme bootstrap (inline `<style>` + `<script>` reading `dinoauth-theme`) in `index.html` so even cold loads / refreshes paint the stored theme immediately.
- Verified via per-frame CDP sampling (55 frames, 0 light frames on SPA navigation) and cold-load paint checks on both dev and `vite preview`; `bun run typecheck`, `bun run test` (27 pass), `bun run build` all pass.

## Follow-up — theme toggle redesign (skill feedback at 1229×553)
- [x] Created one shared `src/shared/components/ThemeToggle.tsx` + `ThemeToggle.css` used in the landing header, auth header and password-recovery header (removed the three separate toggle implementations and their old CSS).
- Visual/motion aligned with `design-taste-frontend` (`references/motion.md` button & focus tokens): 36px circular control (down from 42/44px) with a 44px transparent hit target, 17px sun/moon icons, subtle theme-tinted ring, 440ms rotate/scale + 220ms opacity fluid morph with non-overshooting eases (`cubic-bezier(.22,1,.36,1)` / `(.2,.8,.2,1)`), 1px hover step and 90ms press (`translateY(1px) scale(.985)`) on fine pointers, colour response on hover everywhere, 2px focus ring 2px off, reduced-motion rest state.
- Verified via CDP at 1229×553, 390 and dark/light across all nav bars (toggle QA 11/11, theme QA 14/14, flash sampling 0 light frames); `bun run typecheck`, `bun run test` (27 pass), `bun run build` all pass.
