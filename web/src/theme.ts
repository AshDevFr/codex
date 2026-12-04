import {
  type CSSVariablesResolver,
  createTheme,
  type MantineColorsTuple,
  type MantineTheme,
  type ModalProps,
} from "@mantine/core";
import { contrastRatio, isHexColor, mixHex } from "./colorMath";

// Primary blue color palette (inspired by Komga).
//
// Mantine defaults `primaryShade` to `{ light: 6, dark: 8 }`. Steps 6 and 8
// deliberately share a hue (Tailwind blue-700, `#1d4ed8`) so the brand blue
// reads identically in light and dark schemes and lines up with the PWA
// `theme_color`. Step 9 keeps a darker navy (`#1e3a8a`) for hover/active
// layers.
export const primaryBlue: MantineColorsTuple = [
  "#e6f2ff",
  "#cce4ff",
  "#99c9ff",
  "#66adff",
  "#3b82f6", // Main blue
  "#2563eb",
  "#1d4ed8",
  "#1e40af",
  "#1d4ed8",
  "#1e3a8a",
];

// Untinted base colour of each panel surface, per scheme. The resolver below
// mixes a share of the accent into these; with `--tint: 0%` they are the
// rendered colours. Exported so contrast can be checked against real hex
// values, which `color-mix()` strings do not give a test.
//
// The dark page is deliberately darker than the panel so panels stand out
// from it. The light values are a first pass that follows the previous
// white-card-on-warm-grey look.
export const panelBases = {
  dark: {
    page: "#161618",
    panel: "#1e1e21",
    tile: "#252528",
    chip: "#2a2a2e",
    panelBorder: "#303034",
    controlBorder: "#3a3a3f",
  },
  light: {
    page: "#f7f7f9",
    panel: "#ffffff",
    tile: "#f4f4f6",
    chip: "#eeeef1",
    panelBorder: "#e3e3e8",
    controlBorder: "#ced4da",
  },
} as const;

// `base` with `factor` times the tint strength of accent mixed in. `--tint`
// is a percentage, so the product is one too.
const tinted = (base: string, factor: number): string =>
  `color-mix(in srgb, var(--accent) calc(var(--tint) * ${factor}), ${base})`;

// How much of the tint each surface takes. Smaller surfaces sitting on a
// panel take more so they stay distinguishable as the tint rises; borders
// take the most so the outline carries the palette.
/** What a palette contributes to the theme; see `palette.ts`. */
interface ThemePalette {
  accent: string;
  tintDark: number;
  tintLight: number;
}

// Set by `paletteTheme.ts`, which is the only place that knows how to turn
// an accent into a readable text colour. It is passed in through `other`
// so this file does not import the palette module, which imports this one.
interface PaletteOther {
  palette?: ThemePalette;
  accentText?: { dark: string; light: string };
}

// A palette overrides the tint and replaces the fixed accent-text mix with
// a colour measured to be readable. Without one, the defaults above stand.
const paletteVariables = (
  theme: { other?: unknown },
  scheme: "dark" | "light",
): Record<string, string> => {
  const { palette, accentText } = (theme.other ?? {}) as PaletteOther;
  if (!palette) return {};
  return {
    "--tint": `${scheme === "dark" ? palette.tintDark : palette.tintLight}%`,
    // The component library colours links and the text of light, subtle
    // and outline controls from a fixed shade of the primary colour, which
    // is unreadable for a pale accent on white or a dark one on charcoal.
    // Point them at the measured colour instead.
    ...(accentText
      ? {
          "--accent-text": accentText[scheme],
          "--mantine-color-anchor": accentText[scheme],
          "--mantine-color-accent-text": accentText[scheme],
          "--mantine-color-accent-light-color": accentText[scheme],
          "--mantine-color-accent-outline": accentText[scheme],
        }
      : {}),
  };
};

export const SURFACE_TINT_FACTORS = {
  page: 0.6,
  panel: 1,
  tile: 1.2,
  chip: 1.5,
  panelBorder: 2.5,
  controlBorder: 2.5,
} as const;

const tintedSurfaces = (bases: (typeof panelBases)["dark" | "light"]) => ({
  "--page-bg": tinted(bases.page, SURFACE_TINT_FACTORS.page),
  "--panel-bg": tinted(bases.panel, SURFACE_TINT_FACTORS.panel),
  "--tile-bg": tinted(bases.tile, SURFACE_TINT_FACTORS.tile),
  "--chip-bg": tinted(bases.chip, SURFACE_TINT_FACTORS.chip),
  "--panel-border": tinted(bases.panelBorder, SURFACE_TINT_FACTORS.panelBorder),
  "--control-border": tinted(
    bases.controlBorder,
    SURFACE_TINT_FACTORS.controlBorder,
  ),
});

// The panel edge without its cast shadow: an inset top highlight and a 1px
// outer ring. Used alone where neighbouring drop shadows would overlap.
const PANEL_EDGE_DARK =
  "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 0 0 1px rgba(0, 0, 0, 0.55)";
const PANEL_EDGE_LIGHT =
  "inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 0 0 1px rgba(15, 23, 42, 0.08)";

export const theme = createTheme({
  primaryColor: "blue",
  colors: {
    blue: primaryBlue,
  },

  // Filled controls choose a dark or light label from the fill's luminance,
  // so a light accent (amber, say) does not end up with white text on it.
  autoContrast: true,

  // Only show focus ring for keyboard navigation, not mouse clicks
  focusRing: "auto",

  // Base text color (dark theme defaults)
  black: "#121212",
  white: "#e0e0e0",

  // Component defaults
  defaultRadius: "md",

  // Spacing
  spacing: {
    xs: "0.5rem",
    sm: "0.75rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
  },

  // Breakpoints (em, matching Mantine's default scheme).
  //
  // We override `xs` to a phone-only line at ~482px (30.125em). This is below the
  // common iPhone Pro Max portrait width (~430px) but above smaller phones, giving
  // us a clean "phone vs tablet" cutoff. `sm` (768px) is kept at Mantine's default
  // so existing `visibleFrom="sm"` / `hiddenFrom="sm"` sites are unaffected; new
  // phone-tight behavior should use `xs` instead.
  breakpoints: {
    xs: "30.125em",
    sm: "48em",
    md: "62em",
    lg: "75em",
    xl: "88em",
  },

  // Custom properties for layout
  other: {
    sidebarWidth: 240,
    headerHeight: 64,
  },

  components: {
    AppShell: {
      defaultProps: {
        padding: "md",
      },
    },
    // Card and Paper are the app's panels and share the panel radius.
    // Controls (buttons, inputs) stay on `defaultRadius`.
    // Every card is a bordered panel, so the border is the default and call
    // sites do not repeat it. Paper is left without one on purpose: modals
    // and drawers are built from Paper and would gain an outline.
    Card: {
      defaultProps: {
        shadow: "sm",
        radius: "var(--panel-radius)",
        withBorder: true,
      },
    },
    Paper: {
      defaultProps: {
        radius: "var(--panel-radius)",
      },
    },
    Button: {
      defaultProps: {
        radius: "md",
      },
    },
    // Spring-feel default transition. Mantine's `<Transition>` is a CSS
    // easing wrapper rather than a true spring; pinning the curve to the
    // shared `--ease-out` token + a slightly longer 280ms duration reads as
    // "soft spring" without pulling motion-lib into the portal mount path
    // (Mantine controls its own portal mount/unmount schedule and fights
    // `<AnimatePresence>`). Reader-side drawers inherit the same defaults
    // and keep their text legibility because the rule only changes timing,
    // not opacity or transform.
    Drawer: {
      defaultProps: {
        transitionProps: {
          duration: 280,
          timingFunction: "var(--ease-out)",
        },
      },
    },
    Modal: {
      defaultProps: {
        transitionProps: {
          duration: 240,
          timingFunction: "var(--ease-out)",
        },
      },
      styles: {
        content: {
          // Make modals wider on desktop
          maxWidth: "min(90vw, var(--modal-size))",
        },
      },
      vars: (_theme: MantineTheme, props: ModalProps) => {
        // Increase modal sizes for desktop
        const sizeMap: Record<string, string> = {
          xs: "400px",
          sm: "500px",
          md: "600px",
          lg: "800px",
          xl: "1000px",
        };
        const size = props.size as string | undefined;
        return {
          root: {
            "--modal-size": sizeMap[size || "md"] || size || "600px",
          },
        };
      },
    },
  },
});

// CSS variables resolver for light/dark mode specific customizations.
//
// Surface and shadow tokens are defined here so later polish phases can lean
// on a stable depth ladder.
//
// Elevation ladder (--surface-1/2/3):
//   1 = body / app-shell-main background
//   2 = raised card sitting on top of body
//   3 = elevated menu/popover/modal floating above cards
// Dark-mode steps follow the iOS systemBackground family (#1c1c1e / #2c2c2e
// / #3a3a3c) so cards visibly separate from the body. Light-mode steps keep
// today's values to avoid an uncoordinated palette shift before later
// phases apply the depth refresh.
//
// Shadows (--shadow-xs/sm/md/lg/xl) carry the depth language that Phase 2
// uses to replace the current 1px-solid-border treatment. Dark-mode alphas
// are higher because shadows over a near-black body need more contrast to
// be perceptible.
//
// Phase 2 also exposes:
//   --surface-border-hairline: an almost-invisible 1px line used in place of
//     the old `--mantine-color-default-border` solid line on the header,
//     sidebar, card, menu and modal surfaces. The hairline lets us keep a
//     pixel-precise edge without the "drawn-on" look the solid border had.
//
// Panel tokens. Every panel surface is a neutral base with a share of the
// accent mixed in, so two variables retint the whole app:
//   --accent: the palette colour (defaults to the primary colour)
//   --tint:   how strongly surfaces take it, as a percentage (default 0%)
//
//   token              derived as
//   --page-bg          accent mixed 0.6 x tint into the page base
//   --panel-bg         accent mixed 1 x tint into the panel base
//   --tile-bg          accent mixed 1.2 x tint into the tile base
//   --chip-bg          accent mixed 1.5 x tint into the chip base
//   --panel-border     accent mixed 2.5 x tint into the border base
//   --control-border   accent mixed 2.5 x tint into the control border base
//   --accent-soft      translucent accent, for active and selected fills
//   --accent-text      accent pulled towards the text colour, for links
//   --panel-shadow     top highlight + outer ring + soft drop shadow
//   --panel-shadow-flat  highlight + ring only
//   --panel-radius / --tile-radius / --cover-radius  16px / 12px / 10px
//
// Bases are in `panelBases` above. The derived tokens reference `--accent`
// and `--tint` through `var()`, and all of them are declared on `:root`, so
// overriding the two inputs on the root element recomputes everything.
// Setting them on a descendant does not: the derived values are already
// computed by the time they inherit.
const TEXT_CONTRAST = 4.5;

/**
 * Darker text for the built-in colours in the light scheme.
 *
 * The component library draws coloured text, and the label of a light or
 * outline badge or button, in the same shade it uses for fills. On a white
 * panel that is too pale to read for most hues: yellow is under two to
 * one, green and orange about two and a half.
 *
 * Each colour is mixed towards black only as far as it takes to reach text
 * contrast on the hardest background it meets, which is the pale fill of a
 * light control in that same colour over the grey page. Fills, borders of
 * filled controls and the dark scheme are left alone.
 *
 * The accent is skipped: the palette supplies its own measured text colour.
 */
function statusTextVariables(theme: MantineTheme): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const [name, shades] of Object.entries(theme.colors)) {
    if (name === "dark" || name === "accent") continue;
    const base = shades?.[6];
    if (!isHexColor(base)) continue;
    const hardest = mixHex(base, panelBases.light.page, 0.12);
    let text = base;
    for (let step = 0; step <= 20; step += 1) {
      text = mixHex("#000000", base, step / 20);
      if (contrastRatio(text, hardest) >= TEXT_CONTRAST) break;
    }
    variables[`--mantine-color-${name}-text`] = text;
    variables[`--mantine-color-${name}-light-color`] = text;
    variables[`--mantine-color-${name}-outline`] = text;
  }
  return variables;
}

export const cssVariablesResolver: CSSVariablesResolver = (theme) => ({
  variables: {
    "--accent": "var(--mantine-primary-color-filled)",
    "--tint": "0%",
    "--panel-radius": "16px",
    "--tile-radius": "12px",
    "--cover-radius": "10px",
  },
  light: {
    // Light mode: Use a clean white background with better contrast
    "--mantine-color-body": "#ffffff",

    // Improve text contrast in light mode
    "--mantine-color-text": "#1a1b1e",
    "--mantine-color-dimmed": "#495057",

    // AppShell colors for light mode
    "--mantine-color-default": "#ffffff",
    "--mantine-color-default-hover": "#f8f9fa",
    "--mantine-color-default-border": "#dee2e6",

    // App-shell-main sits one notch warmer than the body so pure-white
    // cards separate cleanly from the page; cards stay pure white.
    "--app-shell-main-bg": "#f7f7f9",
    "--card-bg": "var(--panel-bg)",

    ...tintedSurfaces(panelBases.light),
    "--accent-soft": "color-mix(in srgb, var(--accent) 12%, transparent)",
    "--accent-text": "color-mix(in srgb, var(--accent) 85%, #000000)",
    ...statusTextVariables(theme),
    ...paletteVariables(theme, "light"),
    "--panel-shadow-flat": PANEL_EDGE_LIGHT,
    "--panel-shadow": `${PANEL_EDGE_LIGHT}, 0 10px 28px rgba(15, 23, 42, 0.08)`,

    // Navbar styling in light mode
    "--mantine-color-gray-light": "#f1f3f5",
    "--mantine-color-gray-light-hover": "#e9ecef",

    // Elevation ladder. Light mode keeps the raised / elevated tiers at
    // pure white and leans on shadows for depth; the body (surface-1)
    // mirrors the warmed app-shell-main above.
    "--surface-1": "#f7f7f9",
    "--surface-2": "#ffffff",
    "--surface-3": "#ffffff",

    // Shadow scale (light): low alpha so cards float without weight.
    "--shadow-xs": "0 1px 2px rgba(15, 23, 42, 0.04)",
    "--shadow-sm":
      "0 1px 2px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)",
    "--shadow-md":
      "0 2px 4px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.06)",
    "--shadow-lg":
      "0 4px 8px rgba(15, 23, 42, 0.08), 0 12px 24px rgba(15, 23, 42, 0.08)",
    "--shadow-xl":
      "0 8px 16px rgba(15, 23, 42, 0.10), 0 24px 48px rgba(15, 23, 42, 0.12)",

    // Hairline borders replace the solid 1px Mantine defaults. Light scheme
    // keeps these near-black at very low alpha so they read as a soft edge
    // rather than a drawn-on line.
    "--surface-border-hairline": "rgba(15, 23, 42, 0.06)",
  },
  dark: {
    // Dark mode follows the iOS systemBackground family: a near-black body
    // with a slight blue undertone, then a distinct raised tier for cards
    // and a third tier for elevated menus / modals. Cards visibly separate
    // from the body without relying on a 1px solid border.
    "--mantine-color-body": "#1c1c1e",
    "--mantine-color-text": "#e0e0e0",
    // Dimmed text needs to clear WCAG AA (4.5:1) on every panel surface
    // and on `--surface-2`, the lightest dark surface still in use;
    // Mantine's default gray[5] (`#909296`) lands at ~4.47:1 there. This
    // value clears it while preserving the visual hierarchy against
    // `--mantine-color-text`.
    "--mantine-color-dimmed": "#9a9da1",

    // AppShell colors for dark mode follow the new body tier so input
    // surfaces, action defaults, and hover states stay aligned with the
    // elevation ladder.
    "--mantine-color-default": "#1c1c1e",
    "--mantine-color-default-hover": "#2c2c2e",
    "--mantine-color-default-border": "#373a40",

    // Cards are panels: `--card-bg` follows the panel surface, and the
    // ring in `--panel-shadow` is what separates a card from the page.
    "--app-shell-main-bg": "#1c1c1e",
    "--card-bg": "var(--panel-bg)",

    ...tintedSurfaces(panelBases.dark),
    "--accent-soft": "color-mix(in srgb, var(--accent) 22%, transparent)",
    "--accent-text": "color-mix(in srgb, var(--accent) 45%, #ffffff)",
    ...paletteVariables(theme, "dark"),
    "--panel-shadow-flat": PANEL_EDGE_DARK,
    "--panel-shadow": `${PANEL_EDGE_DARK}, 0 10px 28px rgba(0, 0, 0, 0.35)`,

    // iOS-aligned elevation ladder (systemBackground / secondarySystemBackground
    // / tertiarySystemBackground). The legacy body / card tokens above
    // point into the first two tiers; menus and modals pull `--surface-3`
    // for the elevated step.
    "--surface-1": "#1c1c1e",
    "--surface-2": "#2c2c2e",
    "--surface-3": "#3a3a3c",

    // Shadow scale (dark): higher alpha than light because shadows over a
    // near-black body need more contrast to be perceptible.
    "--shadow-xs": "0 1px 2px rgba(0, 0, 0, 0.20)",
    "--shadow-sm":
      "0 1px 2px rgba(0, 0, 0, 0.24), 0 1px 3px rgba(0, 0, 0, 0.18)",
    "--shadow-md":
      "0 2px 4px rgba(0, 0, 0, 0.28), 0 4px 12px rgba(0, 0, 0, 0.22)",
    "--shadow-lg":
      "0 4px 8px rgba(0, 0, 0, 0.32), 0 12px 24px rgba(0, 0, 0, 0.28)",
    "--shadow-xl":
      "0 8px 16px rgba(0, 0, 0, 0.38), 0 24px 48px rgba(0, 0, 0, 0.36)",

    // Dark hairlines use a faint white instead of a faint black so the line
    // still reads against the near-black body. Card hairline a touch
    // stronger so grid tiles remain visible even when shadow alpha drops.
    "--surface-border-hairline": "rgba(255, 255, 255, 0.06)",
  },
});
