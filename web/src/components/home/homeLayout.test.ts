import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOME_LAYOUT,
  HOME_SECTION_IDS,
  type HomeLayoutEntry,
  resolveHomeLayout,
  toRows,
} from "./homeLayout";

const full = (id: HomeLayoutEntry["id"]): HomeLayoutEntry => ({
  id,
  width: "full",
});
const half = (id: HomeLayoutEntry["id"]): HomeLayoutEntry => ({
  id,
  width: "half",
});
const ids = (rows: HomeLayoutEntry[][]) => rows.map((r) => r.map((e) => e.id));

describe("DEFAULT_HOME_LAYOUT", () => {
  it("lists every section exactly once", () => {
    const listed = DEFAULT_HOME_LAYOUT.map((e) => e.id);
    expect([...listed].sort()).toEqual([...HOME_SECTION_IDS].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("pairs only the two recently-added sections; everything else has its own row", () => {
    // Recently Read is the user's own history and Recently Updated Series
    // is library news: they are not a pair, so neither is a half.
    expect(ids(toRows(DEFAULT_HOME_LAYOUT))).toEqual([
      ["keep-reading"],
      ["on-deck"],
      ["recently-added-series", "recently-added-books"],
      ["recently-updated-series"],
      ["recently-read"],
    ]);
  });
});

describe("toRows", () => {
  it("returns no rows for an empty layout", () => {
    expect(toRows([])).toEqual([]);
  });

  it("gives each full-width section its own row", () => {
    expect(ids(toRows([full("keep-reading"), full("on-deck")]))).toEqual([
      ["keep-reading"],
      ["on-deck"],
    ]);
  });

  it("pairs consecutive half-width sections", () => {
    expect(
      ids(toRows([half("recently-added-series"), half("recently-read")])),
    ).toEqual([["recently-added-series", "recently-read"]]);
  });

  it("lets a lone half take the whole row", () => {
    // A half followed by a full, and a trailing half, both have nothing to
    // sit beside.
    expect(
      ids(
        toRows([
          half("recently-added-series"),
          full("keep-reading"),
          half("recently-read"),
        ]),
      ),
    ).toEqual([["recently-added-series"], ["keep-reading"], ["recently-read"]]);
  });

  it("pairs halves two by two, leaving an odd one alone", () => {
    expect(
      ids(
        toRows([
          half("recently-added-series"),
          half("recently-added-books"),
          half("recently-read"),
        ]),
      ),
    ).toEqual([
      ["recently-added-series", "recently-added-books"],
      ["recently-read"],
    ]);
  });

  it("preserves the given order", () => {
    expect(ids(toRows([full("on-deck"), full("keep-reading")])).flat()).toEqual(
      ["on-deck", "keep-reading"],
    );
  });
});

describe("resolveHomeLayout", () => {
  const defaults = DEFAULT_HOME_LAYOUT.map((e) => ({ ...e, hidden: false }));

  it("gives the default layout when nothing is stored", () => {
    expect(resolveHomeLayout([])).toEqual(defaults);
    expect(resolveHomeLayout(undefined)).toEqual(defaults);
  });

  it("falls back to the default for a value that is not a list", () => {
    expect(resolveHomeLayout("keep-reading")).toEqual(defaults);
    expect(resolveHomeLayout({ id: "keep-reading" })).toEqual(defaults);
    expect(resolveHomeLayout(null)).toEqual(defaults);
  });

  it("keeps the stored order, widths and hidden flags", () => {
    const stored = [
      { id: "recently-read", width: "full", hidden: false },
      { id: "keep-reading", width: "half", hidden: true },
      { id: "on-deck", width: "half", hidden: false },
      { id: "recently-added-series", width: "full", hidden: false },
      { id: "recently-added-books", width: "full", hidden: true },
      { id: "recently-updated-series", width: "full", hidden: false },
    ];
    expect(resolveHomeLayout(stored)).toEqual(stored);
  });

  it("drops sections it does not know", () => {
    const resolved = resolveHomeLayout([
      { id: "retired-section", width: "full", hidden: false },
      { id: "on-deck", width: "full", hidden: false },
    ]);
    expect(resolved.map((e) => e.id)).not.toContain("retired-section");
    expect(resolved[0]).toEqual({
      id: "on-deck",
      width: "full",
      hidden: false,
    });
  });

  it("appends sections missing from the stored layout, visible, at their default width", () => {
    const resolved = resolveHomeLayout([
      { id: "on-deck", width: "half", hidden: true },
    ]);
    expect(resolved.map((e) => e.id)).toEqual([
      "on-deck",
      "keep-reading",
      "recently-added-series",
      "recently-added-books",
      "recently-updated-series",
      "recently-read",
    ]);
    expect(resolved.slice(1).every((e) => !e.hidden)).toBe(true);
    expect(resolved.find((e) => e.id === "keep-reading")?.width).toBe("full");
    expect(resolved.find((e) => e.id === "recently-read")?.width).toBe("full");
    expect(resolved.find((e) => e.id === "recently-added-books")?.width).toBe(
      "half",
    );
  });

  it("keeps the first of a repeated section", () => {
    const resolved = resolveHomeLayout([
      { id: "on-deck", width: "half", hidden: false },
      { id: "on-deck", width: "full", hidden: true },
    ]);
    expect(resolved.filter((e) => e.id === "on-deck")).toEqual([
      { id: "on-deck", width: "half", hidden: false },
    ]);
  });

  it("repairs entries with a bad width or hidden flag and skips ones that are not objects", () => {
    const resolved = resolveHomeLayout([
      "on-deck",
      null,
      { id: "recently-read", width: "third", hidden: "yes" },
    ]);
    expect(resolved[0]).toEqual({
      id: "recently-read",
      width: "full",
      hidden: false,
    });
    expect(resolved).toHaveLength(HOME_SECTION_IDS.length);
  });
});
