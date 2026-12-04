import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import { describe, expect, it } from "vitest";
import { mixHex } from "./colorMath";
import { cssVariablesResolver, panelBases, theme } from "./theme";

// Minimal WCAG 2.1 contrast helper. Kept in the test file because the only
// place we compute contrast today is the dark-mode contrast assertions
// below; pulling in a dedicated dependency for ~15 lines of arithmetic is
// overkill.
const channelToLinear = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const relativeLuminance = (hex: string): number => {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
};
const contrastRatio = (fg: string, bg: string): number => {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const [lighter, darker] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
};

const SURFACE_TOKENS = ["--surface-1", "--surface-2", "--surface-3"] as const;
const SHADOW_TOKENS = [
  "--shadow-xs",
  "--shadow-sm",
  "--shadow-md",
  "--shadow-lg",
  "--shadow-xl",
] as const;
const HAIRLINE_TOKENS = ["--surface-border-hairline"] as const;

// Tokens every panel, tile and chip reads. Each must resolve in both
// schemes so components never need a scheme-specific fallback.
const PANEL_TOKENS = [
  "--page-bg",
  "--panel-bg",
  "--tile-bg",
  "--chip-bg",
  "--panel-border",
  "--control-border",
  "--accent-soft",
  "--accent-text",
  "--panel-shadow",
  "--panel-shadow-flat",
] as const;
// Surfaces and borders that take a share of the accent.
const TINTED_TOKENS = [
  "--page-bg",
  "--panel-bg",
  "--tile-bg",
  "--chip-bg",
  "--panel-border",
  "--control-border",
] as const;

describe("cssVariablesResolver", () => {
  const resolved = cssVariablesResolver(theme as never);

  it("exposes the elevation ladder and shadow scale in light mode", () => {
    for (const token of SURFACE_TOKENS) {
      expect(resolved.light[token]).toBeTruthy();
    }
    for (const token of SHADOW_TOKENS) {
      expect(resolved.light[token]).toMatch(/rgba\(/);
    }
  });

  it("exposes the iOS dark elevation ladder", () => {
    expect(resolved.dark["--surface-1"]).toBe("#1c1c1e");
    expect(resolved.dark["--surface-2"]).toBe("#2c2c2e");
    expect(resolved.dark["--surface-3"]).toBe("#3a3a3c");
  });

  it("uses higher-alpha shadows in dark mode than light mode", () => {
    // Cheap sanity check: dark-mode shadow strings must contain alpha values
    // > 0.15 (light mode peaks at 0.12). Catches the most common regression:
    // shadow tokens copy-pasted between schemes.
    for (const token of SHADOW_TOKENS) {
      const dark = resolved.dark[token] ?? "";
      const matches = Array.from(dark.matchAll(/rgba\([^)]*,\s*([0-9.]+)\)/g));
      const maxAlpha = Math.max(
        ...matches.map((m) => Number.parseFloat(m[1] ?? "0")),
      );
      expect(maxAlpha).toBeGreaterThan(0.15);
    }
  });

  it("points legacy body / card tokens at the iOS elevation ladder", () => {
    // Dark mode body sits at --surface-1, cards at --surface-2. Light mode
    // body stays white while app-shell-main warms slightly (covered in its
    // own test below).
    expect(resolved.dark["--mantine-color-body"]).toBe("#1c1c1e");
    expect(resolved.light["--mantine-color-body"]).toBe("#ffffff");
    // Cards are panels: the legacy card token follows the panel surface in
    // both schemes instead of carrying its own hex.
    expect(resolved.dark["--card-bg"]).toBe("var(--panel-bg)");
    expect(resolved.light["--card-bg"]).toBe("var(--panel-bg)");
  });

  it("warms the light-mode app-shell-main surface", () => {
    // Main content area sits one notch warmer than the pure-white body so
    // cards have a hair more contrast against it.
    expect(resolved.light["--app-shell-main-bg"]).toBe("#f7f7f9");
    expect(resolved.light["--surface-1"]).toBe("#f7f7f9");
    // Dark app-shell-main collapses onto the body in the iOS ladder.
    expect(resolved.dark["--app-shell-main-bg"]).toBe("#1c1c1e");
  });

  it("keeps primaryBlue[8] aligned with the light-mode brand hue", () => {
    // Mantine defaults `primaryShade.dark = 8`. Steps 6 and 8 deliberately
    // share `#1d4ed8` (Tailwind blue-700) so primary buttons read the same
    // in both schemes and line up with the PWA `theme_color`. Catches the
    // regression where someone reverts step 8 to the older navy `#1e3a8a`.
    const blue = theme.colors?.blue;
    expect(blue).toBeDefined();
    expect(blue?.[8]).toBe("#1d4ed8");
  });

  it("defines every panel token in both schemes", () => {
    for (const token of PANEL_TOKENS) {
      expect(resolved.light[token], `light ${token}`).toBeTruthy();
      expect(resolved.dark[token], `dark ${token}`).toBeTruthy();
    }
  });

  it("defaults the accent to the primary colour with no tint", () => {
    expect(resolved.variables["--accent"]).toBe(
      "var(--mantine-primary-color-filled)",
    );
    // A percentage, not a bare 0: `calc(var(--tint) * n)` inside
    // `color-mix()` is only valid when the operand carries the unit.
    expect(resolved.variables["--tint"]).toBe("0%");
    expect(resolved.variables["--panel-radius"]).toBe("16px");
    expect(resolved.variables["--tile-radius"]).toBe("12px");
    expect(resolved.variables["--cover-radius"]).toBe("10px");
  });

  it("derives every tinted surface from --accent and --tint", () => {
    // Retinting the app must need nothing but these two variables, so each
    // surface has to mix the accent in by a multiple of the tint.
    for (const scheme of ["light", "dark"] as const) {
      for (const token of TINTED_TOKENS) {
        const value = resolved[scheme][token] ?? "";
        expect(value, `${scheme} ${token}`).toMatch(
          /^color-mix\(in srgb, var\(--accent\) calc\(var\(--tint\) \* [0-9.]+\), #[0-9a-f]{6}\)$/,
        );
      }
      expect(resolved[scheme]["--accent-soft"]).toContain("var(--accent)");
      expect(resolved[scheme]["--accent-text"]).toContain("var(--accent)");
    }
  });

  it("mixes each surface into its untinted base", () => {
    for (const scheme of ["light", "dark"] as const) {
      expect(resolved[scheme]["--page-bg"]).toContain(panelBases[scheme].page);
      expect(resolved[scheme]["--panel-bg"]).toContain(
        panelBases[scheme].panel,
      );
      expect(resolved[scheme]["--tile-bg"]).toContain(panelBases[scheme].tile);
      expect(resolved[scheme]["--chip-bg"]).toContain(panelBases[scheme].chip);
    }
    // The dark page sits below the panel so panels stand out from it.
    expect(panelBases.dark.page).toBe("#161618");
    expect(panelBases.dark.panel).toBe("#1e1e21");
  });

  it("builds the panel edge from a highlight, a ring and a drop shadow", () => {
    for (const scheme of ["light", "dark"] as const) {
      const full = resolved[scheme]["--panel-shadow"] ?? "";
      const flat = resolved[scheme]["--panel-shadow-flat"] ?? "";
      expect(full).toMatch(/^inset 0 1px 0 rgba\(/);
      expect(full).toMatch(/0 0 0 1px rgba\(/);
      // The flat variant is the same edge without the cast shadow, for
      // phones and dense grids where neighbouring shadows would overlap.
      expect(full.startsWith(`${flat}, `)).toBe(true);
      expect(flat).not.toMatch(/\d+px \d+px \d+px/);
    }
  });

  it("keeps text WCAG AA on untinted panel, tile and chip surfaces", () => {
    for (const scheme of ["light", "dark"] as const) {
      const text = resolved[scheme]["--mantine-color-text"] ?? "";
      const dimmed = resolved[scheme]["--mantine-color-dimmed"] ?? "";
      for (const surface of ["page", "panel", "tile", "chip"] as const) {
        const bg = panelBases[scheme][surface];
        expect(
          contrastRatio(text, bg),
          `${scheme} text on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(dimmed, bg),
          `${scheme} dimmed on ${surface}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("rounds Card and Paper to the panel radius, leaving controls at md", () => {
    const radiusOf = (name: "Card" | "Paper" | "Button") =>
      (
        theme.components?.[name]?.defaultProps as
          | Record<string, unknown>
          | undefined
      )?.radius;
    expect(radiusOf("Card")).toBe("var(--panel-radius)");
    expect(radiusOf("Paper")).toBe("var(--panel-radius)");
    expect(radiusOf("Button")).toBe("md");
    expect(theme.defaultRadius).toBe("md");
  });

  it("picks a readable label colour on filled controls", () => {
    // Light accents such as amber need a dark label; Mantine chooses it
    // from the fill's luminance once autoContrast is on.
    expect(theme.autoContrast).toBe(true);
  });

  it("keeps dark-mode text WCAG AA on the elevation ladder", () => {
    // `--surface-2` still backs hover states and some legacy surfaces, and
    // is lighter than any panel surface, so it is the hardest case for
    // dimmed text. Mantine's default gray[5] (`#909296`) lands at ~4.47:1
    // there, just under the 4.5:1 floor; computed here so a revert cannot
    // silently land sub-AA contrast.
    const dimmed = resolved.dark["--mantine-color-dimmed"] ?? "";
    const text = resolved.dark["--mantine-color-text"] ?? "";
    const raised = resolved.dark["--surface-2"] ?? "";
    expect(contrastRatio(dimmed, raised)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(text, "#1c1c1e")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(text, raised)).toBeGreaterThanOrEqual(7);
  });

  it("keeps light-mode text WCAG AA on the app-shell-main surface", () => {
    const text = resolved.light["--mantine-color-text"] ?? "";
    const dimmed = resolved.light["--mantine-color-dimmed"] ?? "";
    expect(contrastRatio(text, "#f7f7f9")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(dimmed, "#f7f7f9")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(dimmed, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("exposes hairline border tokens for the Phase 2 depth refresh", () => {
    for (const token of HAIRLINE_TOKENS) {
      // Light uses near-black with low alpha; dark uses near-white with low
      // alpha. Both schemes must define both tokens so the depth refresh CSS
      // can reference them without scheme-specific fallbacks.
      expect(resolved.light[token]).toMatch(/rgba\(/);
      expect(resolved.dark[token]).toMatch(/rgba\(/);
    }
    // Dark hairline is faint-white (`255, 255, 255`) so it reads against the
    // near-black body. Catches regressions where the dark token gets copied
    // from the light scheme.
    expect(resolved.dark["--surface-border-hairline"]).toContain("255");
  });

  describe("status colours as text in light mode", () => {
    // Text in these colours sits on white panels, on the grey page, and
    // on the pale fill of a light badge or button in the same colour. The
    // last is the hardest case.
    const STATUS = [
      "yellow",
      "orange",
      "green",
      "lime",
      "red",
      "gray",
      "grape",
      "teal",
      "cyan",
      "pink",
    ] as const;
    const roles = ["text", "light-color", "outline"] as const;
    // The app hands the resolver the merged theme, with every built-in
    // colour present; the bare override used elsewhere here has only ours.
    const full = cssVariablesResolver(mergeMantineTheme(DEFAULT_THEME, theme));

    it.each(STATUS)("%s text is readable on light surfaces", (name) => {
      const fill = mixHex(
        DEFAULT_THEME.colors[name][6],
        panelBases.light.page,
        0.12,
      );
      for (const role of roles) {
        const value = full.light[`--mantine-color-${name}-${role}`];
        expect(value, `${name}-${role}`).toMatch(/^#[0-9a-f]{6}$/);
        for (const background of [
          panelBases.light.panel,
          panelBases.light.page,
          fill,
        ]) {
          expect(
            contrastRatio(value as string, background),
            `${name}-${role} on ${background}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it("keeps each colour a colour and does not push it to black", () => {
      for (const name of STATUS) {
        const value = full.light[`--mantine-color-${name}-text`] as string;
        expect(contrastRatio(value, "#ffffff"), name).toBeLessThan(9);
      }
    });

    it("does not touch the dark scheme, where these colours already read", () => {
      for (const name of STATUS) {
        for (const role of roles) {
          expect(full.dark[`--mantine-color-${name}-${role}`]).toBeUndefined();
        }
      }
    });
  });

  it("borders cards by default but leaves Paper alone", () => {
    const cardProps = theme.components?.Card?.defaultProps as
      | { withBorder?: boolean }
      | undefined;
    const paperProps = theme.components?.Paper?.defaultProps as
      | { withBorder?: boolean }
      | undefined;
    expect(cardProps?.withBorder).toBe(true);
    // Modals and drawers are built from Paper; a default border there would
    // outline every one of them.
    expect(paperProps?.withBorder).toBeUndefined();
  });

  it("sets spring-feel transition defaults on Drawer and Modal", () => {
    // Phase 3 routes drawers and modals through the shared `--ease-out`
    // curve so reader-side drawers, settings modals, and the mobile search
    // sheet all read as the same motion language. Catches the regression
    // where someone reverts Mantine back to its default linear easing.
    const drawerProps = theme.components?.Drawer?.defaultProps as
      | Record<string, unknown>
      | undefined;
    const drawerTransition = drawerProps?.transitionProps as
      | { duration?: number; timingFunction?: string }
      | undefined;
    expect(drawerTransition?.timingFunction).toBe("var(--ease-out)");
    expect(drawerTransition?.duration).toBeGreaterThanOrEqual(200);

    const modalProps = theme.components?.Modal?.defaultProps as
      | Record<string, unknown>
      | undefined;
    const modalTransition = modalProps?.transitionProps as
      | { duration?: number; timingFunction?: string }
      | undefined;
    expect(modalTransition?.timingFunction).toBe("var(--ease-out)");
    expect(modalTransition?.duration).toBeGreaterThanOrEqual(200);
  });
});
