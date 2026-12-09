# Highlight
A leaf-green marker swept behind the key phrase of a quote or sentence.

- `<span class="sp-mark">` paints `--accent` behind the words with `--radius-sm`; text turns `--on-accent`.
- Add `sp-mark--animate` and toggle `.is-visible` (e.g. with IntersectionObserver) to sweep it in over `--duration-slow`.
- One highlight per quote, on the phrase that carries the claim. Not for UI labels.
- On large quotes, colour the remaining emphasis words with `--text-highlight` instead of more marks.
