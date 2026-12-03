import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/utils";
import { SummaryPanel } from "./SummaryPanel";

const LONG = "A long summary. ".repeat(60);

describe("SummaryPanel", () => {
  it("renders nothing without a summary", () => {
    renderWithProviders(<SummaryPanel summary={null} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    renderWithProviders(<SummaryPanel summary="   " />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("shows a short summary whole, with no toggle", () => {
    renderWithProviders(<SummaryPanel summary="Short and sweet." />);
    expect(screen.getByRole("region", { name: "Summary" })).toHaveTextContent(
      "Short and sweet.",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("collapses a long summary behind a real button that expands it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SummaryPanel summary={LONG} />);

    const more = screen.getByRole("button", { name: "Show more" });
    expect(more).toHaveAttribute("aria-expanded", "false");

    await user.click(more);

    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("treats a multi-paragraph summary as long", () => {
    renderWithProviders(
      <SummaryPanel summary={"One.\n\nTwo.\n\nThree.\n\nFour.\n\nFive."} />,
    );
    expect(
      screen.getByRole("button", { name: "Show more" }),
    ).toBeInTheDocument();
  });
});
