import { beforeEach, describe, expect, it, vi } from "vitest";
import { PALETTES, resolvePalette } from "@/palette";
import { useUserPreferencesStore } from "@/store/userPreferencesStore";
import { renderWithProviders, screen, userEvent, within } from "@/test/utils";
import { AppearanceSettings } from "./AppearanceSettings";

// Changes are synced to the server in the background; not under test here.
vi.mock("@/api/userPreferences", () => ({
  userPreferencesApi: {
    delete: vi.fn(() => Promise.resolve({ preferences: [] })),
    getAll: vi.fn(() => Promise.resolve({ preferences: [] })),
    set: vi.fn(() => Promise.resolve({ preferences: [] })),
  },
}));

const prefs = () => useUserPreferencesStore.getState().preferences;
const palettes = () => screen.getByRole("radiogroup", { name: "Palette" });
const teal = resolvePalette("teal", null);

describe("AppearanceSettings", () => {
  beforeEach(() => {
    localStorage.clear();
    useUserPreferencesStore.setState({ preferences: {}, isLoaded: true });
  });

  it("offers every preset and Custom, with the current palette selected", () => {
    renderWithProviders(<AppearanceSettings />);

    const names = within(palettes())
      .getAllByRole("radio")
      .map((radio) => radio.getAttribute("aria-label"));
    expect(names).toEqual([...PALETTES.map((p) => p.label), "Custom"]);
    expect(
      within(palettes()).getByRole("radio", { name: "Graphite" }),
    ).toBeChecked();
  });

  it("stores the chosen preset", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppearanceSettings />);

    await user.click(within(palettes()).getByRole("radio", { name: "Teal" }));

    expect(prefs()["ui.palette"]).toBe("teal");
    expect(
      within(palettes()).getByRole("radio", { name: "Teal" }),
    ).toBeChecked();
  });

  it("stores the chosen color scheme", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppearanceSettings />);

    const scheme = screen.getByRole("radiogroup", { name: "Color scheme" });
    await user.click(within(scheme).getByRole("radio", { name: "Light" }));

    expect(prefs()["ui.theme"]).toBe("light");
  });

  it("shows the custom editor only when Custom is selected", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppearanceSettings />);
    expect(
      screen.queryByRole("region", { name: "Custom palette" }),
    ).not.toBeInTheDocument();

    await user.click(within(palettes()).getByRole("radio", { name: "Custom" }));

    expect(
      screen.getByRole("region", { name: "Custom palette" }),
    ).toBeInTheDocument();
  });

  it("starts the custom palette as a copy of the palette in use", async () => {
    useUserPreferencesStore.setState({ preferences: { "ui.palette": "teal" } });
    const user = userEvent.setup();
    renderWithProviders(<AppearanceSettings />);

    await user.click(within(palettes()).getByRole("radio", { name: "Custom" }));

    expect(prefs()["ui.palette"]).toBe("custom");
    expect(prefs()["ui.palette_custom"]).toEqual({
      base: "teal",
      accent: teal.accent,
      tintDark: teal.tintDark,
      tintLight: teal.tintLight,
    });
  });

  it("keeps an existing custom palette when Custom is selected again", async () => {
    const mine = { base: "teal", accent: "#aa3366", tintDark: 3, tintLight: 1 };
    useUserPreferencesStore.setState({
      preferences: { "ui.palette": "graphite", "ui.palette_custom": mine },
    });
    const user = userEvent.setup();
    renderWithProviders(<AppearanceSettings />);

    await user.click(within(palettes()).getByRole("radio", { name: "Custom" }));

    expect(prefs()["ui.palette_custom"]).toEqual(mine);
  });

  describe("custom editor", () => {
    const mine = { base: "teal", accent: "#aa3366", tintDark: 3, tintLight: 1 };
    beforeEach(() => {
      useUserPreferencesStore.setState({
        preferences: { "ui.palette": "custom", "ui.palette_custom": mine },
      });
    });

    it("shows the stored values", () => {
      renderWithProviders(<AppearanceSettings />);

      expect(screen.getByLabelText("Accent color")).toHaveValue("#aa3366");
      expect(screen.getByLabelText("Dark surface tint")).toHaveValue("3%");
      expect(screen.getByLabelText("Light surface tint")).toHaveValue("1%");
    });

    it("stores a new accent and leaves the preset it came from alone", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AppearanceSettings />);

      const accent = screen.getByLabelText("Accent color");
      await user.clear(accent);
      await user.type(accent, "#2266cc");

      expect(prefs()["ui.palette_custom"]).toMatchObject({
        base: "teal",
        accent: "#2266cc",
      });
      expect(resolvePalette("teal", null).accent).toBe(teal.accent);
    });

    it("ignores an accent that is not a full hex color", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AppearanceSettings />);

      const accent = screen.getByLabelText("Accent color");
      await user.clear(accent);
      await user.type(accent, "#22");

      expect(prefs()["ui.palette_custom"]).toMatchObject({ accent: "#aa3366" });
    });

    it("stores a new tint", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AppearanceSettings />);

      const tint = screen.getByLabelText("Dark surface tint");
      await user.clear(tint);
      await user.type(tint, "5");

      expect(prefs()["ui.palette_custom"]).toMatchObject({ tintDark: 5 });
    });

    it("starts over from another preset", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AppearanceSettings />);

      await user.click(screen.getByRole("textbox", { name: "Start from" }));
      await user.click(await screen.findByRole("option", { name: "Violet" }));

      const violet = resolvePalette("violet", null);
      expect(prefs()["ui.palette_custom"]).toEqual({
        base: "violet",
        accent: violet.accent,
        tintDark: violet.tintDark,
        tintLight: violet.tintLight,
      });
    });

    it("resets to the preset it was started from", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AppearanceSettings />);

      await user.click(screen.getByRole("button", { name: "Reset to Teal" }));

      expect(prefs()["ui.palette_custom"]).toEqual({
        base: "teal",
        accent: teal.accent,
        tintDark: teal.tintDark,
        tintLight: teal.tintLight,
      });
    });
  });
});
