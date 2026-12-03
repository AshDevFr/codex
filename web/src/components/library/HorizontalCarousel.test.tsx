import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, within } from "@/test/utils";
import { HorizontalCarousel } from "./HorizontalCarousel";

describe("HorizontalCarousel", () => {
  it("renders its title and children", () => {
    renderWithProviders(
      <HorizontalCarousel title="Keep Reading">
        <div>Item</div>
      </HorizontalCarousel>,
    );

    expect(screen.getByText("Keep Reading")).toBeInTheDocument();
    expect(screen.getByText("Item")).toBeInTheDocument();
  });

  it("renders a 'See all' link pointing at seeAllLink when provided", () => {
    renderWithProviders(
      <HorizontalCarousel
        title="Keep Reading"
        seeAllLink="/libraries/all/keep-reading"
      >
        <div>Item</div>
      </HorizontalCarousel>,
    );

    const link = screen.getByRole("link", { name: /see all/i });
    expect(link).toHaveAttribute("href", "/libraries/all/keep-reading");
  });

  it("does not render a 'See all' link when seeAllLink is omitted", () => {
    renderWithProviders(
      <HorizontalCarousel title="Keep Reading">
        <div>Item</div>
      </HorizontalCarousel>,
    );

    expect(
      screen.queryByRole("link", { name: /see all/i }),
    ).not.toBeInTheDocument();
  });

  it("is a panel named by its title, with the scroll buttons in its header", () => {
    renderWithProviders(
      <HorizontalCarousel title="Keep Reading" subtitle="Pick up again">
        <div>Item</div>
      </HorizontalCarousel>,
    );

    const panel = screen.getByRole("region", { name: "Keep Reading" });
    expect(
      within(panel).getByRole("heading", { level: 2, name: "Keep Reading" }),
    ).toBeInTheDocument();
    expect(within(panel).getByText("Pick up again")).toBeInTheDocument();
    expect(
      within(panel).getByRole("button", { name: "Scroll left" }),
    ).toBeInTheDocument();
    expect(
      within(panel).getByRole("button", { name: "Scroll right" }),
    ).toBeInTheDocument();
  });

  it("shows a count only when one is given", () => {
    const { rerender } = renderWithProviders(
      <HorizontalCarousel title="Keep Reading" count={7}>
        <div>Item</div>
      </HorizontalCarousel>,
    );
    expect(screen.getByTestId("count-badge")).toHaveTextContent("7");

    rerender(
      <HorizontalCarousel title="Keep Reading">
        <div>Item</div>
      </HorizontalCarousel>,
    );
    expect(screen.queryByTestId("count-badge")).not.toBeInTheDocument();
  });
});
