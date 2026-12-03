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

/** What each section is called, on the page and when arranging it. */
export const HOME_SECTION_TITLES: Record<HomeSectionId, string> = {
  "keep-reading": "Keep Reading",
  "on-deck": "On Deck",
  "recently-added-series": "Recently Added Series",
  "recently-added-books": "Recently Added Books",
  "recently-updated-series": "Recently Updated Series",
  "recently-read": "Recently Read",
};

export interface HomeLayoutEntry {
  id: HomeSectionId;
  /** `half` shares a row with a neighbouring half on wide screens. */
  width: "full" | "half";
  /** A hidden section is not shown and does not fetch. */
  hidden?: boolean;
}

/** A layout entry with every field decided, as stored for a user. */
export type StoredHomeLayoutEntry = Required<HomeLayoutEntry>;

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

const isSectionId = (value: unknown): value is HomeSectionId =>
  typeof value === "string" &&
  (HOME_SECTION_IDS as readonly string[]).includes(value);

/**
 * Turn whatever was stored for a user into a layout that is safe to render.
 *
 * The stored value outlives the release that wrote it, so it is treated as
 * untrusted: sections that no longer exist are dropped, a repeated section
 * keeps its first position, and a bad width falls back to that section's
 * default. Sections the stored layout has never heard of are appended
 * visible, so a section added in a later release shows up instead of
 * staying hidden behind an old saved layout.
 */
export function resolveHomeLayout(stored: unknown): StoredHomeLayoutEntry[] {
  const defaultWidth = (id: HomeSectionId) =>
    DEFAULT_HOME_LAYOUT.find((entry) => entry.id === id)?.width ?? "full";

  const resolved: StoredHomeLayoutEntry[] = [];
  const seen = new Set<HomeSectionId>();

  for (const item of Array.isArray(stored) ? stored : []) {
    if (typeof item !== "object" || item === null) continue;
    const { id, width, hidden } = item as Record<string, unknown>;
    if (!isSectionId(id) || seen.has(id)) continue;
    seen.add(id);
    resolved.push({
      id,
      width: width === "full" || width === "half" ? width : defaultWidth(id),
      hidden: hidden === true,
    });
  }

  for (const entry of DEFAULT_HOME_LAYOUT) {
    if (!seen.has(entry.id)) {
      resolved.push({ id: entry.id, width: entry.width, hidden: false });
    }
  }
  return resolved;
}
