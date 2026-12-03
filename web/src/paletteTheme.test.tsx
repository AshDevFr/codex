import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  accentShades,
  contrastRatio,
  PALETTES,
  paletteSurface,
  resolvePalette,
} from "./palette";
import { themeForPalette, usePaletteTheme } from "./paletteTheme";
import { useUserPreferencesStore } from "./store/userPreferencesStore";
import { cssVariablesResolver, primaryBlue, theme } from "./theme";

const resolve = (t: unknown) =>
  cssVariablesResolver(t as Parameters<typeof cssVariablesResolver>[0]);

describe("themeForPalette", () => {
  it("makes the palette's accent the primary colour and leaves blue alone", () => {
    const ember = resolvePalette("charcoal-ember", null);
    const built = themeForPalette(ember);

    expect(built.primaryColor).toBe("accent");
    expect(built.colors?.accent).toEqual(accentShades(ember.accent));
    expect(built.colors?.blue).toEqual(primaryBlue);
  });

  it("keeps the rest of the base theme", () => {
    const built = themeForPalette(resolvePalette("teal", null));
    expect(built.autoContrast).toBe(true);
    expect(built.defaultRadius).toBe(theme.defaultRadius);
  });

  it("gives the default palette the same primary shades as before", () => {
    const built = themeForPalette(resolvePalette("graphite", null));
    expect(built.colors?.accent).toEqual(primaryBlue);
  });
});

describe("cssVariablesResolver with a palette", () => {
  it("sets the tint per scheme", () => {
    const teal = resolvePalette("teal", null);
    const vars = resolve(themeForPalette(teal));

    expect(vars.dark["--tint"]).toBe(`${teal.tintDark}%`);
    expect(vars.light["--tint"]).toBe(`${teal.tintLight}%`);
  });

  it("leaves the tint at zero and the accent on the primary colour without one", () => {
    const vars = resolve(theme);
    expect(vars.variables["--tint"]).toBe("0%");
    expect(vars.variables["--accent"]).toBe(
      "var(--mantine-primary-color-filled)",
    );
    expect(vars.dark["--tint"]).toBeUndefined();
  });

  it.each(PALETTES)(
    "gives $label an accent text colour readable on every surface",
    (palette) => {
      const vars = resolve(themeForPalette(palette));
      for (const scheme of ["dark", "light"] as const) {
        const text = vars[scheme]["--accent-text"] as string;
        expect(text).toMatch(/^#[0-9a-f]{6}$/);
        // Links and the text of light, subtle and outline controls use it too.
        expect(vars[scheme]["--mantine-color-anchor"]).toBe(text);
        expect(vars[scheme]["--mantine-color-accent-light-color"]).toBe(text);
        expect(vars[scheme]["--mantine-color-accent-outline"]).toBe(text);
        for (const surface of ["panel", "tile", "chip"] as const) {
          expect(
            contrastRatio(text, paletteSurface(palette, scheme, surface)),
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    },
  );
});

describe("usePaletteTheme", () => {
  beforeEach(() => {
    useUserPreferencesStore.setState({ preferences: {}, isLoaded: true });
  });

  const paletteId = () =>
    (
      renderHook(() => usePaletteTheme()).result.current.other as {
        palette: { id: string };
      }
    ).palette.id;

  it("uses the default palette when nothing is stored", () => {
    expect(paletteId()).toBe("graphite");
  });

  it("uses the stored preset", () => {
    useUserPreferencesStore.setState({
      preferences: { "ui.palette": "violet" },
    });
    expect(paletteId()).toBe("violet");
  });

  it("uses the stored custom palette", () => {
    useUserPreferencesStore.setState({
      preferences: {
        "ui.palette": "custom",
        "ui.palette_custom": {
          base: "teal",
          accent: "#aa3366",
          tintDark: 2,
          tintLight: 1,
        },
      },
    });
    const { result } = renderHook(() => usePaletteTheme());
    expect(result.current.colors?.accent?.[6]).toBe("#aa3366");
  });
});
