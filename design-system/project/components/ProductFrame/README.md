# ProductFrame
A frosted-glass frame (22px corners, deep soft shadow) around a light product window, used to show the app over photography or colour.

- `.sp-frame` (white 70%, `--shadow-frame`, `--radius-3xl`, 10px padding) → `.sp-window` (stone-50, `--radius-xl`, hairline) → `.sp-window__bar` with three grey dots → `.sp-window__body`.
- Build product UI from `DataList`, `Badge`, `OptionCard`, `SegmentedControl` and `sp-btn--sm`. Product UI uses the stone scale, not the marketing paper/sand scale.
- Place over a photo or a `--surface-muted` panel; let it bleed off the panel edge.
