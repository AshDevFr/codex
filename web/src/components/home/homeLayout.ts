/**
 * The sections a home-style feed can show, and how they are arranged.
 *
 * The arrangement is data, not JSX order, so a different layout can be
 * swapped in without touching how any section renders.
 */

export const HOME_SECTION_IDS = [
  "keep-reading",
  "on-deck",
  "recently-added-series",
  "recently-added-books",
  "recently-updated-series",
  "recently-read",
] as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export interface HomeLayoutEntry {
  id: HomeSectionId;
  /** `half` shares a row with a neighbouring half on wide screens. */
  width: "full" | "half";
}

/**
 * What the user is in the middle of comes first and gets the full width;
 * the browse-style feeds follow in pairs.
 */
export const DEFAULT_HOME_LAYOUT: readonly HomeLayoutEntry[] = [
  { id: "keep-reading", width: "full" },
  { id: "on-deck", width: "full" },
  { id: "recently-added-series", width: "half" },
  { id: "recently-added-books", width: "half" },
  { id: "recently-updated-series", width: "half" },
  { id: "recently-read", width: "half" },
];

/**
 * Group sections into rows of one or two. Two consecutive halves share a
 * row; a half with no half after it takes the row alone, so there is never
 * an empty column.
 *
 * Pass only the sections that will actually render: a half whose partner
 * has nothing to show should not be left beside a gap.
 */
export function toRows<T extends { width: "full" | "half" }>(
  entries: readonly T[],
): T[][] {
  const rows: T[][] = [];
  let i = 0;
  while (i < entries.length) {
    const current = entries[i] as T;
    const next = entries[i + 1];
    if (current.width === "half" && next?.width === "half") {
      rows.push([current, next]);
      i += 2;
    } else {
      rows.push([current]);
      i += 1;
    }
  }
  return rows;
}
