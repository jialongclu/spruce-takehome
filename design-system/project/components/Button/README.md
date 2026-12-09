# Button
Rounded-rectangle buttons in Manrope 600 with a soft bevel; the leaf-green primary is the one action you want people to take.

## Variants
| Class | Use |
| --- | --- |
| `sp-btn--primary` | The main CTA ("Book a call"). Fill `--accent`, text `--on-accent`, `--shadow-button-primary`. One per view. |
| `sp-btn--secondary` | The partner action ("Watch demo"). White with `--shadow-button-secondary`. |
| `sp-btn--strong` | Dark forest button on light sections ("Read customer stories", "See all FAQs"). Flips to leaf on `data-theme="forest"`. |
| `sp-btn--ghost` | Low-emphasis actions in toolbars and nav. |
| `sp-btn--sm` | Product-UI size (32px, `--radius-md`): Cancel / Create proposal in dialogs. |

## Rules
- Size: `12px 22px` padding, `--radius-lg` (8px), label style `label` (14px / 600 / -0.02em). Never pill-shaped.
- Pair primary + secondary side by side with a `--space-3` gap (`sp-btn-row`); primary first.
- Labels are 1 to 3 words, sentence case, verb first: "Book a call", "Watch demo", "Create proposal". No trailing arrows or emoji.
- Use `<a>` for navigation, `<button>` for actions. Focus shows a 2px `--focus-ring` outline offset 2px.
