# DataList
Label/value rows in an inset stone panel, the core pattern of the product UI ("Panels — 10 · 4.3 kWp").

- `<dl class="sp-datalist">` with `<div><dt/><dd/></div>` rows. Labels `--stone-500` 13px / 500, values `--stone-900` 13px / 600, tabular numbers, right-aligned.
- Use `—` for not-yet-known values. Combine values with a middle dot: "2 strings · 3.6 kW".
- Keep units short and lowercase where standard (kWh, kWp, W); money with £ and thousands separators.
