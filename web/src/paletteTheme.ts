import {
  defaultVariantColorsResolver,
  type MantineThemeOverride,
  mergeThemeOverrides,
  parseThemeColor,
  type VariantColorsResolver,
} from "@mantine/core";
import { useMemo } from "react";
import {
  accentShades,
  accentTextFor,
  contrastRatio,
  type Palette,
  resolvePalette,
} from "./palette";
import { useUserPreferencesStore } from "./store/userPreferencesStore";
import { theme } from "./theme";

const LABEL_DARK = "#121212";
const LABEL_LIGHT = "#ffffff";

/**
 * Picks the label colour for controls filled with the accent.
 *
 * The component library chooses between its black and white by comparing
 * the fill's luminance with one fixed threshold. That gets mid-tone accents
 * wrong: an orange or a green sits just under the threshold, is given the
 * light label, and ends up below the contrast a label needs. The threshold
 * is shared with every other colour, so moving it would change red and
 * green buttons too.
 *
 * Here the two candidates are measured against the actual fill and the
 * better one is used, for the accent only. Everything else goes through the
 * default resolver untouched.
 */
function accentLabelResolver(fill: string): VariantColorsResolver {
  const label =
    contrastRatio(LABEL_DARK, fill) >= contrastRatio(LABEL_LIGHT, fill)
      ? LABEL_DARK
      : LABEL_LIGHT;
  return (input) => {
    const resolved = defaultVariantColorsResolver(input);
    if (input.variant !== "filled") return resolved;
    const parsed = parseThemeColor({
      color: input.color || input.theme.primaryColor,
      theme: input.theme,
    });
    return parsed.color === "accent" ? { ...resolved, color: label } : resolved;
  };
}

/**
 * The app theme with a palette applied.
 *
 * The accent becomes a colour of its own and the primary one, so controls
 * that follow the primary colour retint while anything that asks for blue
 * by name stays blue. The palette also rides along in `other`, where the
 * CSS variables resolver picks up its tint and derives the text colour.
 */
export function themeForPalette(palette: Palette): MantineThemeOverride {
  const shades = accentShades(palette.accent);
  return mergeThemeOverrides(theme, {
    primaryColor: "accent",
    colors: { accent: shades },
    variantColorResolver: accentLabelResolver(shades[6]),
    other: {
      palette,
      accentText: {
        dark: accentTextFor(palette, "dark"),
        light: accentTextFor(palette, "light"),
      },
    },
  });
}

/** The theme for the palette the current user has chosen. */
export function usePaletteTheme(): MantineThemeOverride {
  const selected = useUserPreferencesStore(
    (state) => state.preferences["ui.palette"],
  );
  const custom = useUserPreferencesStore(
    (state) => state.preferences["ui.palette_custom"],
  );
  return useMemo(
    () => themeForPalette(resolvePalette(selected, custom)),
    [selected, custom],
  );
}
