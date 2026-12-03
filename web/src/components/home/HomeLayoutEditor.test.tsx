import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent, within } from "@/test/utils";
import { HomeLayoutEditor } from "./HomeLayoutEditor";
import { resolveHomeLayout } from "./homeLayout";

const setup = (stored: unknown = []) => {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  renderWithProviders(
    <HomeLayoutEditor
      layout={resolveHomeLayout(stored)}
      onSave={onSave}
      onCancel={onCancel}
    />,
  );
  return { onSave, onCancel, user: userEvent.setup() };
};

const shownTitles = () =>
  within(screen.getByRole("list", { name: "Sections on Home" }))
    .getAllByRole("heading", { level: 2 })
    .map((h) => h.textContent);

const saved = (onSave: ReturnType<typeof vi.fn>) =>
  onSave.mock.calls[0]?.[0] as { id: string; width: string; hidden: boolean }[];

describe("HomeLayoutEditor", () => {
  it("lists the visible sections in order, each with its controls", () => {
    setup();

    expect(shownTitles()).toEqual([
      "Keep Reading",
      "On Deck",
      "Recently Added Series",
      "Recently Added Books",
      "Recently Updated Series",
      "Recently Read",
    ]);
    expect(
      screen.getByRole("button", { name: "Drag Keep Reading to reorder" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Hide Keep Reading" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Width of Keep Reading" }),
    ).toBeInTheDocument();
  });

  it("cannot move the first section up or the last one down", () => {
    setup();

    expect(
      screen.getByRole("button", { name: "Move Keep Reading up" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Move Recently Read down" }),
    ).toBeDisabled();
  });

  it("reorders with the move buttons and saves the new order", async () => {
    const { user, onSave } = setup();

    await user.click(screen.getByRole("button", { name: "Move On Deck up" }));
    expect(shownTitles().slice(0, 2)).toEqual(["On Deck", "Keep Reading"]);

    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(
      saved(onSave)
        .slice(0, 2)
        .map((e) => e.id),
    ).toEqual(["on-deck", "keep-reading"]);
  });

  it("switches a section between full and half width", async () => {
    const { user, onSave } = setup();

    const width = screen.getByRole("radiogroup", {
      name: "Width of Keep Reading",
    });
    expect(within(width).getByRole("radio", { name: "Full" })).toBeChecked();
    await user.click(within(width).getByRole("radio", { name: "Half" }));
    await user.click(screen.getByRole("button", { name: "Done" }));

    expect(saved(onSave).find((e) => e.id === "keep-reading")?.width).toBe(
      "half",
    );
  });

  it("hides a section and lists it where it can be shown again", async () => {
    const { user, onSave } = setup();

    await user.click(screen.getByRole("button", { name: "Hide On Deck" }));
    expect(shownTitles()).not.toContain("On Deck");

    const hidden = screen.getByRole("region", { name: "Hidden sections" });
    expect(within(hidden).getByText("On Deck")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(saved(onSave).find((e) => e.id === "on-deck")?.hidden).toBe(true);
  });

  it("shows a hidden section again at the end of the page", async () => {
    const { user } = setup([{ id: "on-deck", width: "full", hidden: true }]);
    expect(shownTitles()).not.toContain("On Deck");

    await user.click(screen.getByRole("button", { name: "Show On Deck" }));

    expect(shownTitles().at(-1)).toBe("On Deck");
    expect(
      screen.queryByRole("region", { name: "Hidden sections" }),
    ).not.toBeInTheDocument();
  });

  it("has no hidden list when every section is shown", () => {
    setup();
    expect(
      screen.queryByRole("region", { name: "Hidden sections" }),
    ).not.toBeInTheDocument();
  });

  it("resets to the default layout, which saves as nothing stored", async () => {
    const { user, onSave } = setup([
      { id: "recently-read", width: "full", hidden: false },
      { id: "keep-reading", width: "half", hidden: true },
    ]);
    expect(shownTitles()[0]).toBe("Recently Read");

    await user.click(screen.getByRole("button", { name: "Reset to default" }));
    expect(shownTitles()[0]).toBe("Keep Reading");
    expect(shownTitles()).toHaveLength(6);

    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onSave).toHaveBeenCalledWith([]);
  });

  it("cancels without saving", async () => {
    const { user, onSave, onCancel } = setup();

    await user.click(screen.getByRole("button", { name: "Hide On Deck" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
