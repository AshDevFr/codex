import { type MantineThemeOverride, mergeThemeOverrides } from "@mantine/core";
import { useMemo } from "react";
import {
  accentShades,
  accentTextFor,
  type Palette,
  resolvePalette,
} from "./palette";
import { useUserPreferencesStore } from "./store/userPreferencesStore";
import { theme } from "./theme";

/**
 * The app theme with a palette applied.
 *
 * The accent becomes a colour of its own and the primary one, so controls
 * that follow the primary colour retint while anything that asks for blue
 * by name stays blue. The palette also rides along in `other`, where the
 * CSS variables resolver picks up its tint and derives the text colour.
 */
export function themeForPalette(palette: Palette): MantineThemeOverride {
  return mergeThemeOverrides(theme, {
    primaryColor: "accent",
    colors: { accent: accentShades(palette.accent) },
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
