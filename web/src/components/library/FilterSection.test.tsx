import { IconTag } from "@tabler/icons-react";
import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, within } from "@/test/utils";
import { FilterSection } from "./FilterSection";

describe("FilterSection", () => {
  it("is a region named by its heading and holds its controls", () => {
    renderWithProviders(
      <FilterSection title="Metadata" icon={IconTag}>
        <button type="button">Inside</button>
      </FilterSection>,
    );

    const region = screen.getByRole("region", { name: "Metadata" });
    expect(
      within(region).getByRole("heading", { name: "Metadata" }),
    ).toBeInTheDocument();
    expect(
      within(region).getByRole("button", { name: "Inside" }),
    ).toBeVisible();
  });
});
