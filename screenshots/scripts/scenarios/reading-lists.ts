import { Page, BrowserContext } from "playwright";
import { captureScreenshot } from "../utils/screenshot.js";
import { waitForPageReady, waitForImages } from "../utils/wait.js";

const COLLECTION_NAME = "Staff Picks";
const READ_LIST_NAME = "Weekend Reads";

// How many series go into the collection and onto Want to Read, and how
// many books go onto the read list.
const SERIES_TO_ADD = 4;
const BOOKS_TO_ADD = 5;

/**
 * Collections, read lists, Want to Read and reading statistics.
 *
 * These pages are empty on a fresh server, so the scenario fills them the
 * way a reader would: it creates a collection and a read list, then adds
 * series and books to them from their detail pages. Running it twice is
 * safe: anything that already exists is reused and left as it is.
 */
export async function run(page: Page, _context: BrowserContext): Promise<void> {
  console.log("  📑 Capturing collections, read lists and reading pages...");

  await captureCollections(page);
  await captureReadLists(page);
  await captureWantToRead(page);
  await captureReadingStats(page);
}

/**
 * Collect the distinct detail-page links on a grid page.
 */
async function collectLinks(page: Page, path: string, hrefPart: string, limit: number): Promise<string[]> {
  await page.goto(path);
  await waitForPageReady(page);
  await page.waitForTimeout(1000);

  const hrefs = await page.$$eval(
    `main a[href*="${hrefPart}"]`,
    (links) => links.map((link) => link.getAttribute("href") ?? ""),
  );
  return [...new Set(hrefs.filter(Boolean))].slice(0, limit);
}

/**
 * Capture a grid page with the pointer parked in the top corner. A click
 * that led here leaves the pointer over whichever card lands under it, and
 * that card's hover panel would cover its neighbors in the picture.
 */
async function captureGrid(page: Page, name: string): Promise<void> {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  await captureScreenshot(page, name);
}

/**
 * Create a collection or read list from its index page, unless one with
 * that name is already there. Captures the creation dialog.
 */
async function createFromIndex(
  page: Page,
  indexPath: string,
  buttonName: string,
  itemName: string,
  dialogShot: string,
): Promise<void> {
  await page.goto(indexPath);
  await waitForPageReady(page);

  if ((await page.locator("main").getByText(itemName, { exact: true }).count()) > 0) {
    console.log(`      "${itemName}" already exists`);
    return;
  }

  const createButton = page.locator("main").getByRole("button", { name: buttonName }).first();
  if ((await createButton.count()) === 0) {
    console.log(`      ⚠️  "${buttonName}" button not found`);
    return;
  }
  await createButton.click();
  await page.waitForSelector('[role="dialog"]', { state: "visible", timeout: 5000 });
  await page.waitForTimeout(400);

  const dialog = page.locator('[role="dialog"]').first();
  await dialog.getByLabel("Name").first().fill(itemName);
  await page.waitForTimeout(200);
  await captureScreenshot(page, dialogShot);

  await dialog.getByRole("button", { name: "Create", exact: true }).click();
  await page.waitForSelector('[role="dialog"]', { state: "hidden", timeout: 10000 }).catch(() => {});
  await waitForPageReady(page);
  console.log(`      ✓ "${itemName}" created`);
}

/**
 * On a detail page, open the "add to ..." menu and tick the named entry.
 * Returns the menu to closed. Captures the open menu when asked.
 */
async function addViaMenu(
  page: Page,
  menuButtonLabel: string,
  itemName: string,
  menuShot?: string,
): Promise<void> {
  const menuButton = page.locator(`main button[aria-label="${menuButtonLabel}"]`).first();
  if ((await menuButton.count()) === 0) {
    console.log(`      ⚠️  "${menuButtonLabel}" button not found`);
    return;
  }
  await menuButton.click();

  const item = page.locator(`[role="menuitem"]:has-text("${itemName}")`).first();
  try {
    await item.waitFor({ state: "visible", timeout: 5000 });
  } catch {
    console.log(`      ⚠️  "${itemName}" not offered in the menu`);
    await page.keyboard.press("Escape");
    return;
  }

  // A check mark in the entry means this page is already a member.
  const alreadyMember = (await item.locator("svg.tabler-icon-check").count()) > 0;
  if (!alreadyMember) {
    await item.click();
    await page.waitForTimeout(700);
  }
  if (menuShot) {
    await captureScreenshot(page, menuShot);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
}

async function captureCollections(page: Page): Promise<void> {
  console.log("    📷 Collections");
  await createFromIndex(
    page,
    "/collections",
    "New Collection",
    COLLECTION_NAME,
    "collections/new-collection-modal",
  );

  const seriesLinks = await collectLinks(page, "/libraries/all/series", "/series/", SERIES_TO_ADD);
  if (seriesLinks.length === 0) {
    console.log("      ⚠️  No series found, the collection stays empty");
  }

  let first = true;
  for (const href of seriesLinks) {
    await page.goto(href);
    await waitForPageReady(page);
    await page.waitForTimeout(500);

    await addViaMenu(
      page,
      "Add to collection",
      COLLECTION_NAME,
      first ? "collections/add-to-collection-menu" : undefined,
    );

    // Put the same series on Want to Read, for that page's capture later.
    const wantToRead = page.locator('main button[aria-label="Add to Want to Read"]').first();
    if ((await wantToRead.count()) > 0) {
      await wantToRead.click();
      await page.waitForTimeout(500);
    }
    first = false;
  }

  await page.goto("/collections");
  await waitForPageReady(page);
  await waitForImages(page).catch(() => {});
  await captureGrid(page, "collections/collections-list");

  const collectionLink = page.locator(`main a[href^="/collections/"]:has-text("${COLLECTION_NAME}")`).first();
  if ((await collectionLink.count()) > 0) {
    await collectionLink.click();
    await waitForPageReady(page);
    await waitForImages(page).catch(() => {});
    await captureGrid(page, "collections/collection-detail");
  } else {
    console.log("      ⚠️  Collection not found on the list");
  }
}

async function captureReadLists(page: Page): Promise<void> {
  console.log("    📷 Read lists");
  await createFromIndex(
    page,
    "/readlists",
    "New Read List",
    READ_LIST_NAME,
    "collections/new-read-list-modal",
  );

  const bookLinks = await collectLinks(page, "/libraries/all/books", "/books/", BOOKS_TO_ADD);
  if (bookLinks.length === 0) {
    console.log("      ⚠️  No books found, the read list stays empty");
  }

  let first = true;
  for (const href of bookLinks) {
    await page.goto(href);
    await waitForPageReady(page);
    await page.waitForTimeout(500);
    await addViaMenu(
      page,
      "Add to read list",
      READ_LIST_NAME,
      first ? "collections/add-to-read-list-menu" : undefined,
    );
    first = false;
  }

  await page.goto("/readlists");
  await waitForPageReady(page);
  await waitForImages(page).catch(() => {});
  await captureGrid(page, "collections/read-lists-list");

  const readListLink = page.locator(`main a[href^="/readlists/"]:has-text("${READ_LIST_NAME}")`).first();
  if ((await readListLink.count()) > 0) {
    await readListLink.click();
    await waitForPageReady(page);
    await waitForImages(page).catch(() => {});
    await captureGrid(page, "collections/read-list-detail");
  } else {
    console.log("      ⚠️  Read list not found on the list");
  }
}

async function captureWantToRead(page: Page): Promise<void> {
  console.log("    📷 Want to Read");
  await page.goto("/want-to-read");
  await waitForPageReady(page);
  await waitForImages(page).catch(() => {});
  await captureGrid(page, "collections/want-to-read");
}

/**
 * Reading statistics. The numbers come from whatever the reader scenario
 * read earlier in the run, so this has to run after it.
 */
async function captureReadingStats(page: Page): Promise<void> {
  console.log("    📷 Reading statistics");
  await page.goto("/reading-stats");
  await waitForPageReady(page);
  await page.waitForTimeout(1000);
  await captureScreenshot(page, "reading/reading-stats");
  await captureScreenshot(page, "reading/reading-stats-full", { fullPage: true });
}
