import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "@/test/utils";
import { CountBadge } from "./CountBadge";
import { IconTile } from "./IconTile";
import { StatTile } from "./StatTile";
import { TagPill } from "./TagPill";

const css = readFileSync(
  resolve(process.cwd(), "src/components/ui/tiles.module.css"),
  "utf8",
);
const rule = (name: string): string =>
  new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";

describe("IconTile", () => {
  it("renders its icon and hides it from assistive technology", () => {
    renderWithProviders(
      <IconTile data-testid="tile">
        <svg data-testid="icon" />
      </IconTile>,
    );
    const tile = screen.getByTestId("tile");
    expect(tile).toContainElement(screen.getByTestId("icon"));
    // Decorative: the adjacent title carries the meaning.
    expect(tile).toHaveAttribute("aria-hidden", "true");
  });

  it("uses the soft accent fill and accent text colour", () => {
    expect(rule("iconTile")).toMatch(
      /background-color:\s*var\(--accent-soft\)/,
    );
    expect(rule("iconTile")).toMatch(/color:\s*var\(--accent-text\)/);
  });
});

describe("CountBadge", () => {
  it("renders the count", () => {
    renderWithProviders(<CountBadge count={412} />);
    expect(screen.getByTestId("count-badge")).toHaveTextContent("412");
  });

  it("accepts a preformatted string", () => {
    renderWithProviders(<CountBadge count="99+" />);
    expect(screen.getByTestId("count-badge")).toHaveTextContent("99+");
  });

  it("sits on the chip surface", () => {
    expect(rule("countBadge")).toMatch(/background-color:\s*var\(--chip-bg\)/);
  });
});

describe("StatTile", () => {
  it("renders a label and its value", () => {
    renderWithProviders(<StatTile label="Pages" value="212" />);
    expect(screen.getByText("Pages")).toBeInTheDocument();
    expect(screen.getByText("212")).toBeInTheDocument();
  });

  it("pairs label and value as a term and its description", () => {
    renderWithProviders(
      <dl>
        <StatTile label="Size" value="84 MB" />
      </dl>,
    );
    expect(screen.getByRole("term")).toHaveTextContent("Size");
    expect(screen.getByRole("definition")).toHaveTextContent("84 MB");
  });

  it("sits on the tile surface with the tile radius", () => {
    expect(rule("statTile")).toMatch(/background-color:\s*var\(--tile-bg\)/);
    expect(rule("statTile")).toMatch(/border-radius:\s*var\(--tile-radius\)/);
    expect(rule("statTile")).toMatch(
      /border:\s*1px solid var\(--panel-border\)/,
    );
  });
});

describe("TagPill", () => {
  it("renders a filled pill by default", () => {
    renderWithProviders(<TagPill>Seinen</TagPill>);
    expect(screen.getByText("Seinen")).toHaveAttribute(
      "data-variant",
      "filled",
    );
  });

  it("renders an outline pill on request", () => {
    renderWithProviders(<TagPill variant="outline">CBZ</TagPill>);
    expect(screen.getByText("CBZ")).toHaveAttribute("data-variant", "outline");
  });

  it("reads chip fill and control border from the tokens", () => {
    expect(css).toMatch(
      /\.tagPill\[data-variant="filled"\]\s*\{[^}]*background-color:\s*var\(--chip-bg\)/,
    );
    expect(css).toMatch(
      /\.tagPill\[data-variant="outline"\]\s*\{[^}]*border-color:\s*var\(--control-border\)/,
    );
  });
});

describe("tile styles", () => {
  it("carry no colour literals of their own", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
  });
});
