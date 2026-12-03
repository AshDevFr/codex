import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, within } from "@/test/utils";
import { PanelHeader, SectionPanel } from "./SectionPanel";

const css = readFileSync(
  resolve(process.cwd(), "src/components/ui/SectionPanel.module.css"),
  "utf8",
);

describe("SectionPanel", () => {
  it("renders a region named by its title, with its children", () => {
    renderWithProviders(
      <SectionPanel title="Keep Reading">
        <p>body content</p>
      </SectionPanel>,
    );

    const region = screen.getByRole("region", { name: "Keep Reading" });
    expect(region.tagName).toBe("SECTION");
    expect(within(region).getByText("body content")).toBeInTheDocument();
    expect(
      within(region).getByRole("heading", { level: 2, name: "Keep Reading" }),
    ).toBeInTheDocument();
  });

  it("shows the count next to the title without adding it to the name", () => {
    renderWithProviders(
      <SectionPanel title="Keep Reading" count={7}>
        <p>body</p>
      </SectionPanel>,
    );

    expect(screen.getByTestId("count-badge")).toHaveTextContent("7");
    // The count sits outside the heading so the region is announced by
    // its title alone.
    expect(
      screen.getByRole("region", { name: "Keep Reading" }),
    ).toBeInTheDocument();
  });

  it("shows a zero count", () => {
    renderWithProviders(
      <SectionPanel title="On Deck" count={0}>
        <p>body</p>
      </SectionPanel>,
    );
    expect(screen.getByTestId("count-badge")).toHaveTextContent("0");
  });

  it("renders no count badge when count is omitted", () => {
    renderWithProviders(
      <SectionPanel title="Summary">
        <p>body</p>
      </SectionPanel>,
    );
    expect(screen.queryByTestId("count-badge")).not.toBeInTheDocument();
  });

  it("renders subtitle, icon and actions", () => {
    renderWithProviders(
      <SectionPanel
        title="On Deck"
        subtitle="Next book in series you have been reading"
        icon={<svg data-testid="panel-icon" />}
        actions={<button type="button">See all</button>}
      >
        <p>body</p>
      </SectionPanel>,
    );

    const region = screen.getByRole("region", { name: "On Deck" });
    expect(
      within(region).getByText("Next book in series you have been reading"),
    ).toBeInTheDocument();
    expect(within(region).getByTestId("panel-icon")).toBeInTheDocument();
    expect(
      within(region).getByRole("button", { name: "See all" }),
    ).toBeInTheDocument();
  });

  it("uses the requested heading level", () => {
    renderWithProviders(
      <SectionPanel title="Books" order={3}>
        <p>body</p>
      </SectionPanel>,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Books" }),
    ).toBeInTheDocument();
  });

  it("renders without a header when no title is given", () => {
    renderWithProviders(
      <SectionPanel aria-label="Book overview">
        <p>hero</p>
      </SectionPanel>,
    );
    const region = screen.getByRole("region", { name: "Book overview" });
    expect(within(region).queryByRole("heading")).not.toBeInTheDocument();
    expect(within(region).getByText("hero")).toBeInTheDocument();
  });

  it("exposes the padding choice and forwards other props", () => {
    renderWithProviders(
      <SectionPanel title="Details" padding="lg" data-testid="panel">
        <p>body</p>
      </SectionPanel>,
    );
    expect(screen.getByTestId("panel")).toHaveAttribute("data-padding", "lg");
  });

  it("passes loading and empty children through unchanged", () => {
    const { rerender } = renderWithProviders(
      <SectionPanel title="Recently Added">
        <div data-testid="skeleton" />
      </SectionPanel>,
    );
    expect(screen.getByTestId("skeleton")).toBeInTheDocument();

    rerender(<SectionPanel title="Recently Added">{null}</SectionPanel>);
    expect(
      screen.getByRole("region", { name: "Recently Added" }),
    ).toBeInTheDocument();
  });
});

describe("PanelHeader", () => {
  it("puts the given id on the heading so a container can reference it", () => {
    renderWithProviders(<PanelHeader title="Ratings" titleId="ratings-h" />);
    expect(screen.getByRole("heading", { name: "Ratings" })).toHaveAttribute(
      "id",
      "ratings-h",
    );
  });
});

describe("SectionPanel styles", () => {
  it("takes surface, border, radius and shadow from the panel tokens", () => {
    const panel = /\.panel\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(panel).toMatch(/background-color:\s*var\(--panel-bg\)/);
    expect(panel).toMatch(/border:\s*1px solid var\(--panel-border\)/);
    expect(panel).toMatch(/border-radius:\s*var\(--panel-radius\)/);
    expect(panel).toMatch(/box-shadow:\s*var\(--panel-shadow\)/);
    // Hover panels and bulk-selection toolbars on cards must be able to
    // extend past the panel edge.
    expect(panel).not.toMatch(/overflow/);
  });

  it("carries no colour literals of its own", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
  });

  it("lets the header wrap on narrow widths", () => {
    const header = /\.header\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(header).toMatch(/flex-wrap:\s*wrap/);
  });
});
