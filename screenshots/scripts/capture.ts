import { chromium, Browser, BrowserContext, Page } from "playwright";
import { config } from "../playwright.config.js";
import { printScreenshotSummary } from "./utils/screenshot.js";

// Scenario imports (placeholders, not yet implemented):
// import { runSetupScenario } from "./scenarios/setup.js";
// import { runLibrariesScenario } from "./scenarios/libraries.js";
// import { runSettingsScenario } from "./scenarios/settings.js";
// import { runReaderScenario } from "./scenarios/reader.js";
// import { runNavigationScenario } from "./scenarios/navigation.js";

interface ScenarioModule {
  run: (page: Page, context: BrowserContext) => Promise<void>;
  name: string;
}

/**
 * Main screenshot capture orchestration
 */
async function main(): Promise<void> {
  console.log("\n" + "=".repeat(50));
  console.log("Codex Screenshot Automation");
  console.log("=".repeat(50));
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`Viewport: ${config.viewport.width}x${config.viewport.height} @${config.deviceScaleFactor}x`);
  console.log(`Output: ${config.outputDir}`);
  console.log("=".repeat(50) + "\n");

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;

  try {
    // Launch browser
    console.log("🚀 Launching browser...");
    browser = await chromium.launch({
      headless: true,
    });

    // Create context with dark mode and viewport settings
    context = await browser.newContext({
      viewport: config.viewport,
      deviceScaleFactor: config.deviceScaleFactor,
      colorScheme: "dark",
      baseURL: config.baseUrl,
    });

    const page = await context.newPage();

    // Wait for frontend to be available
    console.log("⏳ Waiting for frontend to be ready...");
    await waitForFrontend(page);
    console.log("✓ Frontend is ready\n");

    // Run scenarios in sequence
    const scenarios: ScenarioModule[] = [];

    // Dynamically import scenarios if they exist
    try {
      const setup = await import("./scenarios/setup.js");
      scenarios.push({ name: "Setup Wizard", run: setup.run });
    } catch {
      console.log("⚠️  Setup scenario not found, skipping");
    }

    try {
      const libraries = await import("./scenarios/libraries.js");
      scenarios.push({ name: "Libraries", run: libraries.run });
    } catch {
      console.log("⚠️  Libraries scenario not found, skipping");
    }

    // Settings is now captured during Libraries scenario (while scans run)
    // to ensure Tasks/Metrics pages have data

    try {
      const reader = await import("./scenarios/reader.js");
      scenarios.push({ name: "Reader", run: reader.run });
    } catch {
      console.log("⚠️  Reader scenario not found, skipping");
    }

    try {
      const navigation = await import("./scenarios/navigation.js");
      scenarios.push({ name: "Navigation", run: navigation.run });
    } catch {
      console.log("⚠️  Navigation scenario not found, skipping");
    }

    // Advanced search depends on libraries having scanned content so the
    // filter builder produces non-empty results.
    try {
      const search = await import("./scenarios/search.js");
      scenarios.push({ name: "Advanced Search", run: search.run });
    } catch {
      console.log("⚠️  Search scenario not found, skipping");
    }

    // Offline downloads page renders even with an empty offline cache.
    try {
      const downloads = await import("./scenarios/downloads.js");
      scenarios.push({ name: "Offline Downloads", run: downloads.run });
    } catch {
      console.log("⚠️  Downloads scenario not found, skipping");
    }

    try {
      const plugins = await import("./scenarios/plugins.js");
      scenarios.push({ name: "Plugins", run: plugins.run });
    } catch {
      console.log("⚠️  Plugins scenario not found, skipping");
    }

    // Series-detail extras need plugins installed (the Fetch Metadata
    // submenu sources its entries from installed plugins).
    try {
      const seriesDetail = await import("./scenarios/series-detail.js");
      scenarios.push({ name: "Series Detail", run: seriesDetail.run });
    } catch {
      console.log("⚠️  Series Detail scenario not found, skipping");
    }

    // Library jobs editor needs at least one metadata-provider plugin
    // installed so the provider dropdown is populated.
    try {
      const libraryJobs = await import("./scenarios/library-jobs.js");
      scenarios.push({ name: "Library Jobs", run: libraryJobs.run });
    } catch {
      console.log("⚠️  Library Jobs scenario not found, skipping");
    }

    // Releases scenario depends on the MangaUpdates plugin being
    // installed by the Plugins scenario, so it runs after.
    try {
      const releases = await import("./scenarios/releases.js");
      scenarios.push({ name: "Releases", run: releases.run });
    } catch {
      console.log("⚠️  Releases scenario not found, skipping");
    }

    // Collections, read lists and Want to Read are filled from series and
    // book pages, and reading statistics come from what the Reader scenario
    // read, so this runs once both exist.
    try {
      const readingLists = await import("./scenarios/reading-lists.js");
      scenarios.push({ name: "Reading Lists", run: readingLists.run });
    } catch {
      console.log("⚠️  Reading Lists scenario not found, skipping");
    }

    // Appearance switches the palette and color scheme and puts them back.
    // It runs after the other desktop scenarios so a failure part-way
    // cannot leave them capturing in the wrong look.
    try {
      const appearance = await import("./scenarios/appearance.js");
      scenarios.push({ name: "Appearance", run: appearance.run });
    } catch {
      console.log("⚠️  Appearance scenario not found, skipping");
    }

    // Mobile views open a separate iPhone-sized browser context that
    // shares storage with the desktop session. Runs after the desktop
    // scenarios so libraries are already populated.
    try {
      const mobile = await import("./scenarios/mobile.js");
      scenarios.push({ name: "Mobile", run: mobile.run });
    } catch {
      console.log("⚠️  Mobile scenario not found, skipping");
    }

    // Logout runs last since it logs out and captures the login page
    try {
      const logout = await import("./scenarios/logout.js");
      scenarios.push({ name: "Logout", run: logout.run });
    } catch {
      console.log("⚠️  Logout scenario not found, skipping");
    }

    if (scenarios.length === 0) {
      console.log("\n⚠️  No scenarios found. Please implement scenario modules in ./scenarios/");
      console.log("Expected files:");
      console.log("  - ./scenarios/setup.ts");
      console.log("  - ./scenarios/libraries.ts");
      console.log("  - ./scenarios/settings.ts");
      console.log("  - ./scenarios/reader.ts");
      console.log("  - ./scenarios/navigation.ts");
    }

    // Execute each scenario
    for (const scenario of scenarios) {
      console.log(`\n📷 Running scenario: ${scenario.name}`);
      console.log("-".repeat(40));

      try {
        await scenario.run(page, context);
        console.log(`✓ ${scenario.name} completed`);
      } catch (error) {
        console.error(`✗ ${scenario.name} failed:`, error);
        // Continue with other scenarios even if one fails
      }
    }

    // Print summary
    printScreenshotSummary();

    console.log("✅ Screenshot capture complete!\n");
  } catch (error) {
    console.error("❌ Screenshot capture failed:", error);
    process.exit(1);
  } finally {
    // Cleanup
    if (context) {
      await context.close();
    }
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Wait for the frontend to be available
 * Retries with exponential backoff
 */
async function waitForFrontend(
  page: Page,
  maxRetries: number = 30,
  initialDelay: number = 1000
): Promise<void> {
  let delay = initialDelay;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await page.goto("/", {
        timeout: 10000,
        waitUntil: "domcontentloaded",
      });

      if (response && response.ok()) {
        return;
      }
    } catch {
      // Retry on error
    }

    console.log(`  Waiting for frontend... (attempt ${i + 1}/${maxRetries})`);
    await page.waitForTimeout(delay);
    delay = Math.min(delay * 1.2, 5000); // Cap at 5 seconds
  }

  throw new Error("Frontend did not become available");
}

// Run main
main();
