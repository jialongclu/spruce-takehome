# CLAUDE.md

## What this is

A take-home for Spruce: a prototype solar estimator an installer puts in front of homeowners. The homeowner enters monthly usage (kWh or £ bill), postcode and roof direction and gets an instant estimate of system size, installed cost, yearly savings, payback and CO₂, then can request an exact quote.

- Timebox: about 3 hours. Prefer small, explainable changes over new scope.
- Stack: React 19, TypeScript, Vite, Vitest, oxlint. No backend: installer config comes from `src/data/installers.json` and quote requests are logged to the console.
- Brief: `docs/requirements.md`. Signed-off PRD: `docs/PRD.md` (exported copy; the live Claude Doc linked at its top is the source of truth).

## Run and test

```bash
npm install
npm run dev     # http://localhost:5173, home page links to the demo installers
npm test        # Vitest: src/domain/*.test.ts and src/lib/contact.test.ts
npm run lint    # oxlint
npm run build   # tsc -b + vite build
```

Demo routes: `/acme-solar?source=google`, `/highland-sun`, `/acme-solar?simulate=fail`, `/not-a-real-installer`.

## Architecture

- `src/domain/`: the pure calculation engine. No React, no clock, no network. `estimateSolar(input, config)` produces every number on screen; `hourlyGeneration` is the only source of generation figures (a stub that a real solar model could replace); `rateFit` gives good / borderline / poor with reasons; `postcode.ts` handles UK format and service-area matching. Keep it deterministic and keep the calculation order in the README.
- `src/api/SpruceApi.ts`: the only interface to the outside world, `getInstaller(idOrSlug)` and `submitLead(lead)` (standing in for `GET /installers/:id` and `POST /leads`). `localApi.ts` is the prototype implementation.
- `src/components/SolarEstimator.tsx`: the core component, props `{ config, api, source }`. It must not fetch config itself, so it can run hosted, in a future embed, or in tests. The UI only formats values the estimate already contains.
- `src/HostedPage.tsx`: the `/:slug` entry point. Loads config, reads `?source=` and `utm_*`, handles loading and unknown-installer states. `src/App.tsx` is a tiny router.
- Charts are hand-drawn SVG in `components/charts.tsx`; no chart library.

## Product decisions (from the PRD, don't relitigate)

- UK market: postcodes, £, Smart Export Guarantee. One set of electricity rates per installer.
- The estimate is never gated. Contact details are asked only in the "Get my exact quote" form, which sends a frozen estimate snapshot plus source.
- Fit (`rateFit`) is separate from `serviceArea`: being out of area never makes the fit poor; it only changes the button text. The quote button is never hidden.
- The embed (launcher, pop-up, Web Component, iframe) is NOT built. It is README and interview material only. Don't start building it unless Jia asks.
- Stub values in `domain/defaults.ts` and installer config are placeholders, not real-world figures.

## Design system

- Full Spruce-style kit lives in `design-system/`: `kit/` (tokens.css, components.css, tailwind.preset.js, tokens.json, index.html example, README) and `project/` (source-of-truth tokens.json, component docs and previews).
- The app imports its own vendored copies: `src/main.tsx` imports `src/styles/tokens.css`, `src/styles/components.css`, then `src/styles/app.css`. Those two files are currently identical to `design-system/kit/`. If the kit changes, copy the files into `src/styles/`; don't import from `design-system/` directly.
- `tokens.css` is generated from tokens.json: don't hand-edit it. App-specific layout goes in `src/styles/app.css`.
- Use `sp-` component classes and semantic tokens (`--surface`, `--text`, `--text-muted`, `--accent`, `--border`). Palette tokens only for one-off brand moments. Accent (leaf-400) never for large fills or text on white.
- Spruce colours only; the installer is shown by logo and name. Sentence case, British spelling, £, no emoji. Read `design-system/kit/README.md` before UI work.

## Rules

- The README section "Assumptions, tradeoffs, simplifications and improvements" must be written by Jia personally. Never draft, fill in, suggest text for, or edit that section, even if asked to "finish the README".
- Add or update engine tests in `src/domain/*.test.ts` when changing calculation logic; the 10 testing priorities are listed in `docs/PRD.md` under "Scope for the 3-hour build".
