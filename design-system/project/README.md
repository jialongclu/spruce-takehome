# Spruce-style design system

A design language for calm, credible climate-tech software: deep forest greens, warm paper neutrals, one bright leaf-green accent, a light editorial serif for headlines and a sturdy grotesque for everything else. It is derived from the public marketing page at spruce.eco/solar-battery (computed styles measured December 2026) for use in a take-home exercise. It is an interpretation, not an official Spruce asset: no logos, imagery or proprietary fonts are included.

## How to use it

1. Load `tokens.css` (or the kit's `kit/tokens.css`) once, globally. It defines every colour, font, spacing, radius, shadow and motion token as a CSS custom property, plus type classes like `.display-xl` and `.body-sm`.
2. Load `components/bundle.css` (the kit's `components.css`) for ready-made `sp-` component classes.
3. Using Tailwind? Add `kit/tailwind.preset.js` as a preset. Classes such as `bg-surface`, `text-text-muted`, `bg-forest-900`, `rounded-xl`, `shadow-card`, `text-heading-xl`, `font-display` then map to the same variables.
4. Put `data-theme="forest"` on any section to flip it to the dark forest treatment (hero, footer, CTA bands). Semantic tokens switch automatically.

Always reach for semantic tokens (`--surface`, `--text`, `--text-muted`, `--accent`, `--border`) in components, and palette tokens (`--forest-900`, `--sand-200`) only for one-off brand moments.

## Visual foundations

**Colour.** Two worlds share the page. Marketing surfaces alternate white, warm paper (`--paper-50`) and sand panels (`--sand-200`), with forest-900 bookends (hero and footer). The product UI shown inside frames uses a cooler stone scale (`--stone-50`, `--stone-100`, `--stone-500`, `--stone-900`). Leaf-400 (`--accent`) is rare and purposeful: the primary button, the second half of the hero headline, the marker highlight in quotes. Never use it for large fills or for text on white (it fails contrast); on light surfaces green text is `--forest-600` or `--forest-800`.

**Typography.** Headlines are a light serif (Grenette Pro on the source; this system falls back to the free Newsreader at weight 300) with tight negative tracking: `display-xl` 64px / -0.04em for the hero, `heading-xl` 40px for section H2s, `heading-lg` 26px for panel titles. The serif also sets small, human moments: FAQ questions, tab labels, person names. Everything else is Manrope 500 for reading and 600 for labels and buttons. Weights stay light-to-medium; there is no heavy bold in marketing copy. Numbers in product UI use tabular figures.

**Two-tone headlines.** The hero H1 splits into a plain clause and a highlighted clause (`.sp-hl`): leaf-400 on forest, forest-800 on light. Quotes may sweep a leaf marker (`.sp-mark`) behind one phrase.

**Space and layout.** Sections have 96px vertical padding and a 24px gutter, content capped at 1240px. Inside a section, 64px separates the header from content. Headers are centred, max 560px wide. Cards sit in a 3-up grid with 16px gaps. The base rhythm is 4px with common steps of 8, 12, 16, 24, 32, 48, 64, 96.

**Shape.** Corners are soft but never bubbly: 8px buttons, 12px cards and windows, 22px for the glass frame around product shots, 6px for chips. No pill buttons.

**Depth.** Borders are drawn as 1px low-alpha shadows (`--shadow-hairline`, `--shadow-card`) rather than solid lines, which keeps edges warm and crisp. Real elevation is saved for floating things (`--shadow-popover`, `--shadow-frame`). Buttons carry a tiny inset bevel.

**Imagery.** Real product UI is the hero image: light app windows inside frosted frames, layered over soft, desaturated photography of homes and roofs. Show the work (panel layouts, payback numbers, proposals), never stock people or abstract 3D. Data callouts over images use `sp-badge--dark`.

**Iconography.** Thin line icons (1.5px stroke, rounded caps and joins, `currentColor`), 16 to 20px, usually inside a 40px white tile with a hairline (`FeatureItem`). A free set like Lucide matches well. No filled, duotone or emoji icons.

**Motion.** Calm and functional: 120ms colour hovers, 200ms tabs and accordions, a 400ms marker sweep, product mock-ups that animate a real workflow step by step. Respect `prefers-reduced-motion`.

## Content fundamentals (voice)

- **Outcome first, for the installer.** Headlines name the business result in plain words: "Win more solar and battery jobs", "Proposals that win the job", "Stop the paperwork piling up".
- **Then the how, concretely.** Ledes list real tasks: "Accurately lay out and string the panels, check the shading on each one, and get the mounting kit worked out from your roof."
- **Sentence case everywhere**, including buttons and tabs. British spelling and £.
- **Specific numbers beat adjectives:** "configured in 10 to 15 minutes", "7 yr 6 m payback on Flux", "Saves £1,312 /yr".
- **Friendly, not cute.** Occasional warmth in FAQs ("Yep, absolutely!") but no exclamation-mark marketing, no emoji, no jargon the installer wouldn't use themselves (MCS, DNO and kWp are fine; "synergy" is not).
- **Let customers do the bragging.** Superlatives live in testimonials, quoted verbatim, with a real name and company.
- Button labels: verb first, 1 to 3 words: "Book a call", "Watch demo", "Add to proposal".

## Accessibility notes

- Text pairs checked against WCAG AA: ink on leaf-400 11.4:1; gray-500 on white 5.1:1 and on paper-50 4.8:1; forest-600 on white 5.4:1; leaf-400 on forest-900 9.0:1; stone-500 on white 4.8:1.
- Known weak pair kept from the source: `--text-muted` (gray-500) on `--sand-200` is 4.3:1. Inside sand panels use `--text-secondary` (the components already do).
- Focus is always visible: 2px `--focus-ring` (forest-600 on light, leaf-400 on forest).
- Warning and danger colours are not on the source page; they were added in the same style for forms and status.

## Fonts

| Role | Source font | Free stand-in used here | How to load |
| --- | --- | --- | --- |
| Display serif | Grenette Pro Light (commercial) | Newsreader 300 | Google Fonts (imported at the top of `tokens.css`) |
| Text | Manrope 500/600/700 | Manrope | Google Fonts |
| Mono | Fragment Mono | Fragment Mono | Google Fonts |

If you hold a Grenette Pro licence, self-host it; the `--font-display` stack already lists it first.

## Kit files

The drop-in kit lives beside this system in the project's `spruce-design-system/kit/` folder: `tokens.css`, `tokens.json` (Tailwind-friendly), `tailwind.preset.js`, `components.css` and `index.html` (an example landing page built only from this system).
