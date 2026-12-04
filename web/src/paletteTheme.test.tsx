import {
  DEFAULT_THEME,
  defaultVariantColorsResolver,
  mergeMantineTheme,
} from "@mantine/core";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  accentShades,
  contrastRatio,
  PALETTES,
  type Palette,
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

describe("label on an accent fill", () => {
  const labelFor = (accent: string, color: string | undefined = "accent") => {
    const palette = { ...(PALETTES[0] as Palette), accent };
    const merged = mergeMantineTheme(DEFAULT_THEME, themeForPalette(palette));
    return merged.variantColorResolver({
      color,
      variant: "filled",
      theme: merged,
    });
  };

  it.each(PALETTES.map((palette) => [palette.label, palette.accent] as const))(
    "is readable on a filled %s control",
    (_label, accent) => {
      const label = labelFor(accent).color;
      expect(
        contrastRatio(label, accentShades(accent)[6] as string),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("is dark on a pale accent and light on a deep one", () => {
    expect(labelFor("#ffee55").color).toBe("#121212");
    expect(labelFor("#3b0764").color).toBe("#ffffff");
  });

  it("applies to controls that take the primary colour implicitly", () => {
    expect(labelFor("#f26a1b", undefined).color).toBe(
      labelFor("#f26a1b", "accent").color,
    );
  });

  it("leaves other colours and other variants to the default resolver", () => {
    const palette = { ...(PALETTES[0] as Palette), accent: "#f26a1b" };
    const merged = mergeMantineTheme(DEFAULT_THEME, themeForPalette(palette));
    for (const [color, variant] of [
      ["red", "filled"],
      ["blue", "filled"],
      ["accent", "light"],
      ["accent", "outline"],
    ] as const) {
      expect(
        merged.variantColorResolver({ color, variant, theme: merged }),
      ).toEqual(
        defaultVariantColorsResolver({ color, variant, theme: merged }),
      );
    }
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
