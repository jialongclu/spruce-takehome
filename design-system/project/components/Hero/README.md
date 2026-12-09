# Hero
The forest-green opening block: a two-tone serif headline, a short lede and the primary/secondary button pair.

- Wrap in `data-theme="forest"` so `--surface` is forest-900 and text is paper.
- H1 uses `display-xl` (64px, light, -0.04em). Put the second clause in `<span class="sp-hl">`: leaf-400 on forest, forest-800 on light.
- Lede: `body-lg`, `--text-muted`, max 440px. Then `sp-btn--primary` + `sp-btn--secondary`.
- Top padding `--space-44` (180px) clears the floating nav. Follow it with a product frame (`ProductFrame`) bleeding into the next section.
