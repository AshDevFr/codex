import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, userEvent, within } from "@/test/utils";
import { PillTabs } from "./PillTabs";

const css = readFileSync(resolve(__dirname, "./PillTabs.module.css"), "utf8");

function Example() {
  return (
    <PillTabs defaultValue="one">
      <PillTabs.List aria-label="Example sections">
        <PillTabs.Tab value="one">One</PillTabs.Tab>
        <PillTabs.Tab value="two">Two</PillTabs.Tab>
      </PillTabs.List>
      <PillTabs.Panel value="one">First panel</PillTabs.Panel>
      <PillTabs.Panel value="two">Second panel</PillTabs.Panel>
    </PillTabs>
  );
}

describe("PillTabs", () => {
  it("puts the tabs in a named bar", () => {
    renderWithProviders(<Example />);
    const bar = screen.getByRole("region", { name: "Example sections" });
    expect(bar).toHaveAttribute("data-padding", "sm");
    expect(within(bar).getAllByRole("tab")).toHaveLength(2);
  });

  it("uses the pills variant, not the underlined default", () => {
    renderWithProviders(<Example />);
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute(
      "data-variant",
      "pills",
    );
  });

  it("switches panels when a tab is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Example />);
    expect(screen.getByText("First panel")).toBeVisible();

    await user.click(screen.getByRole("tab", { name: "Two" }));

    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Second panel")).toBeVisible();
  });

  it("fills the current tab with the soft accent and keeps the text color", () => {
    const active = css.match(/\.tabs \.tab\[data-active\]\s*\{([^}]*)\}/)?.[1];
    expect(active).toContain("background-color: var(--accent-soft)");
    expect(active).toContain("color: var(--mantine-color-text)");
  });

  it("keeps the tabs on one scrolling row on phones", () => {
    const phone = css.slice(css.indexOf("@media (max-width"));
    expect(phone).toMatch(/\.tabs \.list\s*\{[^}]*flex-wrap: nowrap/);
    expect(phone).toMatch(/\.tabs \.list\s*\{[^}]*overflow-x: auto/);
  });
});
