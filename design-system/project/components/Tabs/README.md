# Tabs
Wide feature tabs with serif labels that sit flush on a sand panel, used to walk through one workflow in steps.

- Markup: `role="tablist"` of `button.sp-tab[role=tab]` with `aria-selected`, then `.sp-tabpanel[role=tabpanel]`.
- Inactive tabs `--surface-subtle`, active tab joins the `--surface-muted` panel with a 2px forest-600 underline.
- Labels in `heading-sm` serif, 1 to 3 words ("Place panels", "Check shading"). 3 to 4 tabs.
- Panel: `heading-lg` title, `body-sm` text, then `sp-bullets` after a sand rule. Product imagery goes to the right.
- Support arrow keys between tabs (preview includes a minimal script).
