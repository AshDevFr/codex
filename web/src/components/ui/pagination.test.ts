import { describe, expect, it } from "vitest";
import { paginationControlLabels } from "./pagination";

describe("paginationControlLabels", () => {
  it("names each arrow control for what it does", () => {
    expect(paginationControlLabels("previous")).toEqual({
      "aria-label": "Previous page",
    });
    expect(paginationControlLabels("next")).toEqual({
      "aria-label": "Next page",
    });
    expect(paginationControlLabels("first")).toEqual({
      "aria-label": "First page",
    });
    expect(paginationControlLabels("last")).toEqual({
      "aria-label": "Last page",
    });
  });
});
