import { describe, expect, it } from "vitest";
import { COVER_GRID_COLUMNS } from "./coverGrid";

describe("COVER_GRID_COLUMNS", () => {
  it("caps the column minimum at half the row so two always fit", () => {
    expect(COVER_GRID_COLUMNS).toContain("min(150px, calc(50% - 8px))");
    expect(COVER_GRID_COLUMNS).toMatch(/^repeat\(auto-fill, minmax\(/);
  });
});
