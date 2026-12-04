import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Layout cannot be measured in jsdom, so the rule is read from the source.
const css = readFileSync(
  resolve(process.cwd(), "src/components/ui/panelGrid.module.css"),
  "utf8",
);
const rule = /\.panels\s*\{[\s\S]*?\}/.exec(css)?.[0] ?? "";

describe("detail panel grid", () => {
  it("pairs panels when there is room and stacks them otherwise", () => {
    expect(rule).toMatch(/display:\s*grid/);
    expect(rule).toMatch(/grid-template-columns:\s*repeat\(auto-fit/);
  });

  it("stretches the panels of a row to one height", () => {
    // Outlined panels with different bottoms leave a ragged row and dead
    // page background under the short ones.
    expect(rule).toMatch(/align-items:\s*stretch/);
    expect(rule).not.toMatch(/align-items:\s*start/);
  });
});
