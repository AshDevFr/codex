/**
 * Type-safe user preference keys and values.
 *
 * This module provides TypeScript types for type-safe access to user preferences.
 * The API types (UserPreferenceDto, etc.) are auto-generated in api.generated.ts.
 */

/**
 * Map of all known preference keys to their value types.
 * Use this for type-safe preference access.
 */
export interface TypedPreferences {
  // UI preferences
  "ui.theme": "light" | "dark" | "system";

  /** The chosen colour palette: a preset id, or "custom". */
  "ui.palette": string;
  /**
   * The user's own palette: a copy of the preset named by `base` with the
   * accent and tints overridden. Read it through `resolvePalette`.
   */
  "ui.palette_custom": {
    base: string;
    accent: string;
    tintDark: number;
    tintLight: number;
  } | null;

  /**
   * Which Home sections show, in what order and at what width. Empty means
   * the default layout. Read it through `resolveHomeLayout`, which repairs
   * values written by other releases; the entries are loosely typed here
   * because nothing guarantees what an older or newer client stored.
   */
  "home.layout": { id: string; width: "full" | "half"; hidden: boolean }[];

  // Library preferences
  "library.show_deleted_books": boolean;

  // Want to Read preferences
  /** Default sort for the Want to Read queue page. */
  "want_to_read.sort": "newest" | "oldest" | "custom";

  // Release-tracking preferences
  /**
   * Series IDs whose `release_announced` events should NOT bump the badge or
   * surface a toast for this user. The series detail page exposes a per-series
   * mute toggle that writes here; the Release Tracking settings page exposes
   * a "Clear all mutes" action that deletes the preference.
   */
  "release_tracking.muted_series_ids": string[];
}

/**
 * All valid preference keys
 */
export type PreferenceKey = keyof TypedPreferences;

/**
 * Default values for each preference key
 */
export const PREFERENCE_DEFAULTS: TypedPreferences = {
  "ui.theme": "system",
  "ui.palette": "graphite",
  "ui.palette_custom": null,
  "home.layout": [],
  "library.show_deleted_books": false,
  "want_to_read.sort": "newest",
  "release_tracking.muted_series_ids": [],
};

/**
 * Type guard to check if a key is a valid preference key
 */
export function isPreferenceKey(key: string): key is PreferenceKey {
  return key in PREFERENCE_DEFAULTS;
}

/**
 * Get the default value for a preference key
 */
export function getPreferenceDefault<K extends PreferenceKey>(
  key: K,
): TypedPreferences[K] {
  return PREFERENCE_DEFAULTS[key];
}
