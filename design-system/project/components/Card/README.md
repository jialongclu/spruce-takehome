# Card
A quiet rounded container: paper fill, 12px corners, 24px padding, no border by default.

| Class | Use |
| --- | --- |
| `sp-card` | Default. `--surface-subtle` on a white section. |
| `sp-card--raised` | White with `--shadow-card` on paper sections or over imagery. |
| `sp-card--muted` | `--surface-muted` (sand) for feature panels; body text switches to `--text-secondary` for contrast. |

- Title in `heading-md` serif, body in `body-sm` muted. Cards in a row share height; gap `--space-4`.
- Prefer fills to borders. No coloured side borders, no gradients.
