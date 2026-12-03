import { describe, expect, it } from "vitest";
import {
  accentShades,
  contrastRatio,
  DEFAULT_PALETTE_ID,
  maxReadableTint,
  mixHex,
  PALETTES,
  type Palette,
  paletteSurface,
  readableOn,
  resolvePalette,
  TINT_LIMITS,
} from "./palette";
import { primaryBlue } from "./theme";

const SCHEMES = ["dark", "light"] as const;
const SURFACES = ["panel", "tile", "chip"] as const;
const TEXT = {
  dark: { body: "#e0e0e0", dimmed: "#9a9da1" },
  light: { body: "#1a1b1e", dimmed: "#495057" },
};
const AA = 4.5;

describe("colour maths", () => {
  it("measures contrast the WCAG way", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
  });

  it("mixes two colours by a share of the first", () => {
    expect(mixHex("#ffffff", "#000000", 0)).toBe("#000000");
    expect(mixHex("#ffffff", "#000000", 1)).toBe("#ffffff");
    expect(mixHex("#ff0000", "#0000ff", 0.5)).toBe("#800080");
  });
});

describe("presets", () => {
  it("have unique ids and include the default", () => {
    const ids = PALETTES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_PALETTE_ID);
  });

  it("keep the default palette on the existing brand shades and untinted", () => {
    const graphite = resolvePalette(DEFAULT_PALETTE_ID, null);
    expect(graphite.tintDark).toBe(0);
    expect(graphite.tintLight).toBe(0);
    expect(accentShades(graphite.accent)).toEqual(primaryBlue);
  });

  describe.each(PALETTES)("$label", (palette) => {
    it.each(SCHEMES)("keeps body and dimmed text readable in %s", (scheme) => {
      for (const surface of SURFACES) {
        const bg = paletteSurface(palette, scheme, surface);
        expect(contrastRatio(TEXT[scheme].body, bg)).toBeGreaterThanOrEqual(AA);
        expect(contrastRatio(TEXT[scheme].dimmed, bg)).toBeGreaterThanOrEqual(
          AA,
        );
      }
    });

    it.each(SCHEMES)(
      "derives a readable accent text colour in %s",
      (scheme) => {
        for (const surface of SURFACES) {
          const bg = paletteSurface(palette, scheme, surface);
          expect(
            contrastRatio(readableOn(palette.accent, bg, scheme), bg),
          ).toBeGreaterThanOrEqual(AA);
        }
      },
    );
  });
});

describe("readableOn", () => {
  const extremes = ["#ffff99", "#000000", "#ffffff", "#808080", "#00ff00"];

  it.each(extremes)("finds a readable shade of %s on both panels", (accent) => {
    expect(
      contrastRatio(readableOn(accent, "#1e1e21", "dark"), "#1e1e21"),
    ).toBeGreaterThanOrEqual(AA);
    expect(
      contrastRatio(readableOn(accent, "#ffffff", "light"), "#ffffff"),
    ).toBeGreaterThanOrEqual(AA);
  });

  it("leaves an accent that is already readable alone", () => {
    expect(readableOn("#9cc2ff", "#1e1e21", "dark")).toBe("#9cc2ff");
  });
});

describe("accentShades", () => {
  it("gives ten shades with the accent at the filled steps of both schemes", () => {
    const shades = accentShades("#f26a1b");
    expect(shades).toHaveLength(10);
    expect(shades[6]).toBe("#f26a1b");
    expect(shades[8]).toBe("#f26a1b");
    expect(contrastRatio(shades[0], "#ffffff")).toBeLessThan(
      contrastRatio(shades[9], "#ffffff"),
    );
  });
});

describe("resolvePalette", () => {
  const custom = {
    base: "teal",
    accent: "#AA3366",
    tintDark: 4,
    tintLight: 2,
  };

  it("returns the preset for a known id", () => {
    expect(resolvePalette("teal", null).id).toBe("teal");
  });

  it("falls back to the default for an unknown id", () => {
    expect(resolvePalette("neon", null).id).toBe(DEFAULT_PALETTE_ID);
    expect(resolvePalette(undefined, null).id).toBe(DEFAULT_PALETTE_ID);
  });

  it("returns the custom palette when it is selected", () => {
    const resolved: Palette = resolvePalette("custom", custom);
    expect(resolved).toMatchObject({
      id: "custom",
      accent: "#aa3366",
      tintDark: 4,
      tintLight: 2,
    });
  });

  it("clamps custom tints to what stays readable for that accent", () => {
    const resolved = resolvePalette("custom", {
      ...custom,
      accent: "#e0a81c",
      tintDark: 90,
      tintLight: -3,
    });
    expect(resolved.tintDark).toBe(maxReadableTint("#e0a81c", "dark"));
    expect(resolved.tintDark).toBeLessThan(TINT_LIMITS.dark);
    expect(resolved.tintLight).toBe(0);
  });

  it("keeps a custom palette readable at the strongest tint it allows", () => {
    for (const accent of ["#e0a81c", "#65a30d", "#00ffff", "#ff00ff"]) {
      const resolved = resolvePalette("custom", {
        base: "graphite",
        accent,
        tintDark: 100,
        tintLight: 100,
      });
      for (const scheme of SCHEMES) {
        for (const surface of SURFACES) {
          expect(
            contrastRatio(
              TEXT[scheme].dimmed,
              paletteSurface(resolved, scheme, surface),
            ),
          ).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  });

  it("repairs a custom palette field by field from the preset it started from", () => {
    const resolved = resolvePalette("custom", {
      base: "teal",
      accent: "teal-ish",
      tintDark: "lots",
    });
    const teal = resolvePalette("teal", null);
    expect(resolved).toMatchObject({
      id: "custom",
      accent: teal.accent,
      tintDark: teal.tintDark,
      tintLight: teal.tintLight,
    });
  });

  it("uses the default when custom is selected but nothing usable is stored", () => {
    expect(resolvePalette("custom", null).accent).toBe(
      resolvePalette(DEFAULT_PALETTE_ID, null).accent,
    );
    expect(resolvePalette("custom", "nope").id).toBe("custom");
  });
});
