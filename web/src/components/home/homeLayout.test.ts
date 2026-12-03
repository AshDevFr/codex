import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOME_LAYOUT,
  HOME_SECTION_IDS,
  type HomeLayoutEntry,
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

  it("leads with the reading sections at full width, then pairs the rest", () => {
    expect(ids(toRows(DEFAULT_HOME_LAYOUT))).toEqual([
      ["keep-reading"],
      ["on-deck"],
      ["recently-added-series", "recently-added-books"],
      ["recently-updated-series", "recently-read"],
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
