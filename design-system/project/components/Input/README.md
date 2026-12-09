# Input
Text fields with a hairline drawn as an inset shadow, 8px corners and a green focus ring.

- `sp-field` wraps `sp-label`, `sp-input` and optional `sp-help`. Height 40px, `body-sm` text.
- Focus: 1px `--focus-ring` inset plus a soft 3px halo. Error: `aria-invalid="true"` on the input and `sp-field--error` on the wrapper; say what to do in the help text.
- `sp-inline-form` is the newsletter pattern: borderless input and a primary button inside one well. Works on light and forest.
- Labels sit above fields, sentence case, no colons. Placeholders show an example, never the label.
