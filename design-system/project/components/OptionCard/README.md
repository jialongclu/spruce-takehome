# OptionCard
Selectable white cards for choosing between packages, with title, price and meta; the selected card gets a 1.5px ink ring and a filled check.

- A `<label class="sp-option">` around a visually hidden radio (or checkbox for multi-select). Selection styling uses `:has(input:checked)`.
- Content order: title (`ui-sm`), optional image slot, price (15px / 700, tabular), meta (`ui-xs` muted).
- Lay out with `.sp-options` (auto-fit, min 160px). Mark the recommendation with a `sp-badge--brand`, not colour.
