/**
 * Spruce-style Tailwind preset (generated from tokens.json).
 * Load tokens.css globally, then in tailwind.config.js:  presets: [require('./tailwind.preset.js')]
 * Tailwind v4: `@config "./tailwind.preset.js";` or copy values into @theme.
 * Colors use CSS variables, so add data-theme="forest" on a section to flip it.
 * Note: opacity modifiers (bg-accent/50) don't work with var() colours; use the palette hex from tokens.json if you need them.
 */
module.exports = {
  "theme": {
    "extend": {
      "colors": {
        "forest": {
          "950": "var(--forest-950)",
          "900": "var(--forest-900)",
          "850": "var(--forest-850)",
          "800": "var(--forest-800)",
          "700": "var(--forest-700)",
          "600": "var(--forest-600)"
        },
        "leaf": {
          "500": "var(--leaf-500)",
          "400": "var(--leaf-400)",
          "100": "var(--leaf-100)"
        },
        "sage": {
          "200": "var(--sage-200)"
        },
        "white": "var(--white)",
        "paper": {
          "50": "var(--paper-50)",
          "100": "var(--paper-100)",
          "200": "var(--paper-200)"
        },
        "sand": {
          "200": "var(--sand-200)",
          "300": "var(--sand-300)",
          "400": "var(--sand-400)",
          "500": "var(--sand-500)",
          "700": "var(--sand-700)"
        },
        "stone": {
          "100": "var(--stone-100)",
          "50": "var(--stone-50)",
          "500": "var(--stone-500)",
          "900": "var(--stone-900)"
        },
        "line": {
          "200": "var(--line-200)"
        },
        "gray": {
          "500": "var(--gray-500)"
        },
        "slate": {
          "600": "var(--slate-600)"
        },
        "ink": {
          "900": "var(--ink-900)"
        },
        "success": {
          "700": "var(--success-700)",
          "50": "var(--success-50)",
          "600": "var(--success-600)"
        },
        "warning": {
          "700": "var(--warning-700)",
          "50": "var(--warning-50)"
        },
        "danger": {
          "700": "var(--danger-700)",
          "50": "var(--danger-50)"
        },
        "surface": "var(--surface)",
        "surface-subtle": "var(--surface-subtle)",
        "surface-muted": "var(--surface-muted)",
        "surface-raised": "var(--surface-raised)",
        "surface-inverse": "var(--surface-inverse)",
        "text": "var(--text)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "text-highlight": "var(--text-highlight)",
        "text-link": "var(--text-link)",
        "accent": "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "on-accent": "var(--on-accent)",
        "action-strong": "var(--action-strong)",
        "on-action-strong": "var(--on-action-strong)",
        "border": "var(--border)",
        "border-strong": "var(--border-strong)",
        "focus-ring": "var(--focus-ring)"
      },
      "fontFamily": {
        "display": [
          "var(--font-display)"
        ],
        "sans": [
          "var(--font-sans)"
        ],
        "mono": [
          "var(--font-mono)"
        ]
      },
      "fontSize": {
        "display-xl": [
          "64px",
          {
            "lineHeight": "1.1",
            "fontWeight": "300",
            "letterSpacing": "-0.04em"
          }
        ],
        "display-lg": [
          "48px",
          {
            "lineHeight": "1.1",
            "fontWeight": "300",
            "letterSpacing": "-0.04em"
          }
        ],
        "heading-xl": [
          "40px",
          {
            "lineHeight": "1.0",
            "fontWeight": "300",
            "letterSpacing": "-0.02em"
          }
        ],
        "quote-lg": [
          "32px",
          {
            "lineHeight": "1.22",
            "fontWeight": "300",
            "letterSpacing": "-0.015em"
          }
        ],
        "heading-lg": [
          "26px",
          {
            "lineHeight": "1.1",
            "fontWeight": "300",
            "letterSpacing": "-0.02em"
          }
        ],
        "heading-md": [
          "20px",
          {
            "lineHeight": "1.15",
            "fontWeight": "300"
          }
        ],
        "heading-sm": [
          "16px",
          {
            "lineHeight": "1.2",
            "fontWeight": "300"
          }
        ],
        "body-lg": [
          "17px",
          {
            "lineHeight": "1.4",
            "fontWeight": "500"
          }
        ],
        "body": [
          "16px",
          {
            "lineHeight": "1.4",
            "fontWeight": "500"
          }
        ],
        "body-long": [
          "16px",
          {
            "lineHeight": "1.6",
            "fontWeight": "500"
          }
        ],
        "body-sm": [
          "14px",
          {
            "lineHeight": "1.5",
            "fontWeight": "500"
          }
        ],
        "label": [
          "14px",
          {
            "lineHeight": "1.2",
            "fontWeight": "600",
            "letterSpacing": "-0.02em"
          }
        ],
        "eyebrow": [
          "12px",
          {
            "lineHeight": "1.2",
            "fontWeight": "600",
            "letterSpacing": "-0.02em"
          }
        ],
        "caption": [
          "12px",
          {
            "lineHeight": "1.6",
            "fontWeight": "500"
          }
        ],
        "ui-sm": [
          "13px",
          {
            "lineHeight": "1.38",
            "fontWeight": "600"
          }
        ],
        "ui-xs": [
          "11px",
          {
            "lineHeight": "1.45",
            "fontWeight": "600"
          }
        ],
        "mono-sm": [
          "13px",
          {
            "lineHeight": "1.4",
            "fontWeight": "400"
          }
        ]
      },
      "spacing": {
        "1": "var(--space-1)",
        "1.5": "var(--space-1-5)",
        "2": "var(--space-2)",
        "3": "var(--space-3)",
        "4": "var(--space-4)",
        "5": "var(--space-5)",
        "6": "var(--space-6)",
        "8": "var(--space-8)",
        "12": "var(--space-12)",
        "16": "var(--space-16)",
        "24": "var(--space-24)",
        "44": "var(--space-44)"
      },
      "maxWidth": {
        "container": "var(--container-max)"
      },
      "borderRadius": {
        "xs": "var(--radius-xs)",
        "sm": "var(--radius-sm)",
        "md": "var(--radius-md)",
        "lg": "var(--radius-lg)",
        "xl": "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        "3xl": "var(--radius-3xl)",
        "full": "var(--radius-full)"
      },
      "boxShadow": {
        "hairline": "var(--shadow-hairline)",
        "card": "var(--shadow-card)",
        "button-secondary": "var(--shadow-button-secondary)",
        "button-primary": "var(--shadow-button-primary)",
        "control": "var(--shadow-control)",
        "popover": "var(--shadow-popover)",
        "frame": "var(--shadow-frame)"
      },
      "transitionDuration": {
        "fast": "var(--duration-fast)",
        "base": "var(--duration-base)",
        "slow": "var(--duration-slow)"
      },
      "transitionTimingFunction": {
        "out-soft": "var(--ease-out)"
      }
    }
  }
};
