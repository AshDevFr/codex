/**
 * `grid-template-columns` for a grid of cover cards: as many 150px-minimum
 * columns as fit, but never fewer than two. Inside a panel a narrow phone
 * has slightly less than the 316px two 150px columns need, and a single
 * full-width cover per row is far too large.
 */
export const COVER_GRID_COLUMNS =
  "repeat(auto-fill, minmax(min(150px, calc(50% - 8px)), 1fr))";
