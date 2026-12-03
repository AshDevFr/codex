import type { MantineColorsTuple } from "@mantine/core";
import { panelBases, primaryBlue, SURFACE_TINT_FACTORS } from "./theme";

/**
 * Palettes: an accent colour plus how strongly it is mixed into the
 * surfaces, per colour scheme. Everything else a palette shows is derived
 * from those, so a preset is one entry here and a user's own palette is the
 * same three numbers.
 */
export interface Palette {
  id: string;
  label: string;
  /** `#rrggbb`, lower case. */
  accent: string;
  /** Percentage of accent mixed into a dark panel. */
  tintDark: number;
  /** Percentage of accent mixed into a light panel. */
  tintLight: number;
}

export type Scheme = "dark" | "light";

/** The existing brand blue, at the step filled controls use. */
const BRAND_BLUE = primaryBlue[6];

/**
 * The most accent a panel may take for any accent. Past this the surfaces
 * stop reading as neutral. A given accent may allow less: see
 * `maxReadableTint`.
 */
export const TINT_LIMITS = { dark: 16, light: 12 } as const;

export const DEFAULT_PALETTE_ID = "graphite";
export const CUSTOM_PALETTE_ID = "custom";

// Tints differ between presets on purpose: each stays under what
// `maxReadableTint` allows for its accent. Amber and green close the gap to
// dimmed grey text much sooner than blue or violet do.
export const PALETTES: readonly Palette[] = [
  {
    id: "graphite",
    label: "Graphite",
    accent: BRAND_BLUE,
    tintDark: 0,
    tintLight: 0,
  },
  {
    id: "charcoal-ember",
    label: "Charcoal and Ember",
    accent: "#f26a1b",
    tintDark: 0,
    tintLight: 0,
  },
  {
    id: "charcoal-blood-orange",
    label: "Charcoal and Blood Orange",
    accent: "#e2451f",
    tintDark: 0,
    tintLight: 0,
  },
  {
    id: "slate",
    label: "Slate",
    accent: BRAND_BLUE,
    tintDark: 10,
    tintLight: 5,
  },
  { id: "teal", label: "Teal", accent: "#0d9488", tintDark: 8, tintLight: 5 },
  {
    id: "amber",
    label: "Amber",
    accent: "#e0a81c",
    tintDark: 5,
    tintLight: 5,
  },
  {
    id: "green",
    label: "Green",
    accent: "#65a30d",
    tintDark: 6,
    tintLight: 5,
  },
  {
    id: "violet",
    label: "Violet",
    accent: "#7c3aed",
    tintDark: 10,
    tintLight: 5,
  },
];

const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColor = (value: unknown): value is string =>
  typeof value === "string" && HEX.test(value);

const channels = (hex: string): [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];

/**
 * `share` of `a` mixed into `b`, in sRGB: the same result as CSS
 * `color-mix(in srgb, a share, b)`, as a hex string a test can measure.
 */
export function mixHex(a: string, b: string, share: number): string {
  const ca = channels(a);
  const cb = channels(b);
  return `#${ca
    .map((value, i) =>
      Math.round(value * share + (cb[i] as number) * (1 - share))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

/** A surface of the palette as a plain colour. */
export function paletteSurface(
  palette: Pick<Palette, "accent" | "tintDark" | "tintLight">,
  scheme: Scheme,
  surface: keyof typeof SURFACE_TINT_FACTORS,
): string {
  const tint = scheme === "dark" ? palette.tintDark : palette.tintLight;
  return mixHex(
    palette.accent,
    panelBases[scheme][surface],
    Math.min(1, (tint * SURFACE_TINT_FACTORS[surface]) / 100),
  );
}

const AA = 4.5;

/** Dimmed text per scheme: the lowest-contrast text shown on a surface. */
const DIMMED_TEXT = { dark: "#9a9da1", light: "#495057" } as const;
const TEXT_SURFACES = ["panel", "tile", "chip"] as const;

/**
 * The strongest tint, in whole percent, at which dimmed text still passes
 * AA on every surface it sits on. A saturated mid-tone accent closes the
 * gap to grey text quickly, so this differs a lot between accents.
 */
export function maxReadableTint(accent: string, scheme: Scheme): number {
  let max = 0;
  for (let tint = 0; tint <= TINT_LIMITS[scheme]; tint += 1) {
    const readable = TEXT_SURFACES.every(
      (surface) =>
        contrastRatio(
          DIMMED_TEXT[scheme],
          paletteSurface(
            { accent, tintDark: tint, tintLight: tint },
            scheme,
            surface,
          ),
        ) >= AA,
    );
    if (!readable) break;
    max = tint;
  }
  return max;
}

/**
 * The accent as a text colour that passes AA on `background`: the accent
 * itself when it already does, otherwise pulled towards white (dark scheme)
 * or black (light scheme) only as far as needed. This is what lets any
 * accent, including one a user typed in, be used for links and labels.
 */
export function readableOn(
  accent: string,
  background: string,
  scheme: Scheme,
): string {
  const towards = scheme === "dark" ? "#ffffff" : "#000000";
  for (let step = 0; step <= 20; step += 1) {
    const candidate = mixHex(towards, accent, step / 20);
    if (contrastRatio(candidate, background) >= AA) return candidate;
  }
  return towards;
}

/**
 * Ten shades for Mantine from one accent. Filled controls use step 6 in
 * light and step 8 in dark; both are the accent itself so it reads the same
 * in either scheme, as the hand-made brand blue does.
 */
export function accentShades(accent: string): MantineColorsTuple {
  if (accent.toLowerCase() === BRAND_BLUE) return primaryBlue;
  const lighter = (share: number) => mixHex("#ffffff", accent, share);
  const darker = (share: number) => mixHex("#000000", accent, share);
  return [
    lighter(0.9),
    lighter(0.8),
    lighter(0.6),
    lighter(0.4),
    lighter(0.2),
    lighter(0.1),
    accent,
    darker(0.15),
    accent,
    darker(0.3),
  ];
}

const presetById = (id: unknown): Palette | undefined =>
  PALETTES.find((palette) => palette.id === id);

const defaultPalette = (): Palette =>
  presetById(DEFAULT_PALETTE_ID) ?? (PALETTES[0] as Palette);

const clampTint = (value: unknown, limit: number, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(limit, Math.max(0, value))
    : fallback;

/**
 * The palette to apply, from what is stored for the user.
 *
 * A custom palette is a copy of a preset with fields overridden. Stored
 * values are not trusted: a field that is missing or malformed takes the
 * value of the preset the custom palette was started from, and an unknown
 * selection is the default palette.
 */
export function resolvePalette(selected: unknown, custom: unknown): Palette {
  if (selected !== CUSTOM_PALETTE_ID) {
    return presetById(selected) ?? defaultPalette();
  }
  const stored =
    typeof custom === "object" && custom !== null
      ? (custom as Record<string, unknown>)
      : {};
  const base = presetById(stored.base) ?? defaultPalette();
  const accent = isHexColor(stored.accent)
    ? stored.accent.toLowerCase()
    : base.accent;
  // Whatever was stored, never tint past the point where dimmed text on
  // this particular accent stops being readable.
  return {
    id: CUSTOM_PALETTE_ID,
    label: "Custom",
    accent,
    tintDark: clampTint(
      stored.tintDark,
      maxReadableTint(accent, "dark"),
      base.tintDark,
    ),
    tintLight: clampTint(
      stored.tintLight,
      maxReadableTint(accent, "light"),
      base.tintLight,
    ),
  };
}

/**
 * The accent as text for a palette: readable on the panel and on the tiles
 * and chips that sit on it, which take more tint than the panel does.
 */
export function accentTextFor(palette: Palette, scheme: Scheme): string {
  const towards = scheme === "dark" ? "#ffffff" : "#000000";
  const surfaces = TEXT_SURFACES.map((surface) =>
    paletteSurface(palette, scheme, surface),
  );
  for (let step = 0; step <= 20; step += 1) {
    const candidate = mixHex(towards, palette.accent, step / 20);
    if (surfaces.every((bg) => contrastRatio(candidate, bg) >= AA)) {
      return candidate;
    }
  }
  return towards;
}
