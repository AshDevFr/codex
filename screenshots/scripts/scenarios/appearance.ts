import { Page, BrowserContext } from "playwright";
import { captureScreenshot } from "../utils/screenshot.js";
import { waitForPageReady, waitForImages } from "../utils/wait.js";

/**
 * A look to show off: a palette, the color scheme to show it in, and the
 * slug used in the screenshot names.
 */
interface Look {
  palette: string;
  scheme: "Light" | "Dark";
  slug: string;
}

const LOOKS: Look[] = [
  { palette: "Charcoal and Ember", scheme: "Dark", slug: "ember-dark" },
  { palette: "Teal", scheme: "Light", slug: "teal-light" },
  { palette: "Violet", scheme: "Dark", slug: "violet-dark" },
];

/**
 * Appearance scenario
 * Captures the Appearance settings page, Home under a few palettes, and the
 * parts of the interface a reader can rearrange: Home's customize mode, the
 * sidebar folded to a rail, and the filter panel.
 *
 * The palette and color scheme are account preferences, so whatever this
 * scenario changes is put back before it returns: later scenarios must see
 * the look the run started with.
 */
export async function run(page: Page, _context: BrowserContext): Promise<void> {
  console.log("  🎨 Capturing appearance...");

  await openAppearance(page);
  const original = await readCurrentLook(page);
  console.log(`    Starting look: ${original.palette} / ${original.scheme}`);
  await captureScreenshot(page, "appearance/settings");

  try {
    for (const look of LOOKS) {
      console.log(`    📷 ${look.palette} (${look.scheme})`);
      await openAppearance(page);
      await applyLook(page, look.palette, look.scheme);
      await captureScreenshot(page, `appearance/settings-${look.slug}`);

      await page.goto("/");
      await waitForPageReady(page);
      await waitForImages(page).catch(() => {});
      await captureScreenshot(page, `appearance/home-${look.slug}`);
    }

    // The custom palette editor only shows once "Custom" is selected.
    console.log("    📷 Custom palette");
    await openAppearance(page);
    await applyLook(page, "Custom", original.scheme);
    await captureScreenshot(page, "appearance/custom-palette");
  } finally {
    console.log(`    ↩️  Restoring ${original.palette} / ${original.scheme}`);
    await openAppearance(page);
    await applyLook(page, original.palette, original.scheme);
  }

  await captureHomeCustomize(page);
  await captureSidebarRail(page);
  await captureFilterPanel(page);
}

async function openAppearance(page: Page): Promise<void> {
  await page.goto("/settings/appearance");
  await waitForPageReady(page);
  await page.waitForSelector('[role="radiogroup"][aria-label="Palette"]', {
    state: "visible",
    timeout: 10000,
  });
}

/**
 * Read which palette and scheme are selected. "System" resolves to dark
 * here, because the capture browser asks for a dark color scheme.
 */
async function readCurrentLook(page: Page): Promise<{ palette: string; scheme: string }> {
  const palette =
    (await page.locator('input[name="palette"]:checked').first().getAttribute("aria-label")) ??
    "Graphite";

  const checkedScheme = page.locator('[aria-label="Color scheme"] input:checked').first();
  let scheme = "System";
  if ((await checkedScheme.count()) > 0) {
    const value = (await checkedScheme.getAttribute("value")) ?? "system";
    scheme = value.charAt(0).toUpperCase() + value.slice(1);
  }
  return { palette, scheme };
}

/**
 * Select a palette and a color scheme, then wait for the choice to be saved.
 */
async function applyLook(page: Page, palette: string, scheme: string): Promise<void> {
  // The radio input is visually hidden; its label is what a reader clicks.
  await page.locator(`label:has(input[name="palette"][aria-label="${palette}"])`).first().click();
  await page.waitForTimeout(300);

  await page
    .locator(`[aria-label="Color scheme"] label:has-text("${scheme}")`)
    .first()
    .click();

  // Preferences are written to the server after a short debounce.
  await page.waitForTimeout(1500);
  await waitForPageReady(page);
}

/**
 * Home with its layout editor open.
 */
async function captureHomeCustomize(page: Page): Promise<void> {
  console.log("    📷 Home customize mode");
  await page.goto("/");
  await waitForPageReady(page);

  const customize = page.locator("main").getByRole("button", { name: "Customize" }).first();
  if ((await customize.count()) === 0) {
    console.log("      ⚠️  Customize button not found");
    return;
  }
  await customize.click();
  await page.waitForSelector('[aria-label="Sections on Home"]', { state: "visible", timeout: 5000 });
  await page.waitForTimeout(400);
  await captureScreenshot(page, "appearance/home-customize");

  // Leave without saving, so Home keeps its default layout.
  await page.locator("main").getByRole("button", { name: "Cancel" }).first().click();
  await page.waitForTimeout(300);
}

/**
 * The sidebar folded to its icon rail. The fold is remembered by the
 * browser, so it is unfolded again afterwards.
 */
async function captureSidebarRail(page: Page): Promise<void> {
  console.log("    📷 Sidebar rail");
  await page.goto("/");
  await waitForPageReady(page);
  await waitForImages(page).catch(() => {});

  const toggle = page.locator('button[aria-label="Toggle sidebar"]').first();
  if ((await toggle.count()) === 0) {
    console.log("      ⚠️  Sidebar toggle not found");
    return;
  }
  await toggle.click();
  await page.waitForTimeout(600);
  try {
    await captureScreenshot(page, "appearance/sidebar-rail");
  } finally {
    await toggle.click();
    await page.waitForTimeout(600);
  }
}

/**
 * The filter panel on the series grid.
 */
async function captureFilterPanel(page: Page): Promise<void> {
  console.log("    📷 Filter panel");
  await page.goto("/libraries/all/series");
  await waitForPageReady(page);
  await waitForImages(page).catch(() => {});

  const filterButton = page.locator('button[aria-label="Filter options"]').first();
  if ((await filterButton.count()) === 0) {
    console.log("      ⚠️  Filter button not found");
    return;
  }
  await filterButton.click();
  await page.waitForSelector('[role="dialog"]', { state: "visible", timeout: 5000 });
  await page.waitForTimeout(600);
  await captureScreenshot(page, "appearance/filter-panel");

  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
}
