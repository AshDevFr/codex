// Shell geometry shared by the layout and by pages that position
// themselves against it. Kept free of component imports so a page can use
// it without pulling in the whole shell.

/** Drawn width of the desktop sidebar, in pixels. */
export const SIDEBAR_WIDTH = 280;
/** Drawn width of the desktop sidebar when collapsed to icons, in pixels. */
export const RAIL_WIDTH = 72;
/**
 * Gap between the viewport edge and the floating sidebar / header, in
 * pixels. Must match `--shell-inset` at the `sm` breakpoint in index.css.
 */
export const SHELL_INSET = 12;

/**
 * Distance from the top of the viewport to the bottom edge of the header,
 * as a CSS length. Pages that pin something under the header, or size
 * themselves to the space below it, must use this and not the header's
 * height: from `sm` up the header floats below an inset, and an installed
 * app adds the status-bar inset on top.
 */
export const HEADER_BOTTOM = "var(--app-shell-header-offset, 64px)";
