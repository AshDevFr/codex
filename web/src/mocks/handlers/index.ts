/**
 * MSW handlers index
 *
 * Aggregates all mock API handlers for the application.
 */

import { delay, HttpResponse, http } from "msw";
import { accessGroupsHandlers } from "./accessGroups";
import { apiKeysHandlers } from "./apiKeys";
import { authHandlers } from "./auth";
import { bookHandlers } from "./books";
import { cleanupHandlers } from "./cleanup";
import { collectionsHandlers } from "./collections";
import { duplicatesHandlers } from "./duplicates";
import { eventHandlers } from "./events";
import { filterPresetsHandlers } from "./filterPresets";
import { infoHandlers } from "./info";
import { libraryHandlers } from "./libraries";
import { libraryJobsHandlers } from "./libraryJobs";
import { metadataHandlers } from "./metadata";
import { metricsHandlers } from "./metrics";
import { newsHandlers } from "./news";
import { pdfCacheHandlers } from "./pdfCache";
import { pluginStorageHandlers } from "./pluginStorage";
import { pluginsHandlers } from "./plugins";
import { readingStatsHandlers } from "./readingStats";
import { readListsHandlers } from "./readlists";
import { recommendationsHandlers } from "./recommendations";
import { releasesHandlers } from "./releases";
import { seriesHandlers } from "./series";
import { seriesExportsHandlers } from "./seriesExports";
import { settingsHandlers } from "./settings";
import { sharingTagsHandlers } from "./sharingTags";
import { tasksHandlers } from "./tasks";
import { userPluginsHandlers } from "./userPlugins";
import { usersHandlers } from "./users";

// Additional utility handlers
const utilityHandlers = [
  // Health check
  http.get("/api/v1/health", async () => {
    await delay(50);
    return HttpResponse.json({ status: "ok" });
  }),

  // Setup status - configurable via VITE_MOCK_SETUP_REQUIRED env var
  // Registration enabled defaults to true to match mock settings
  http.get("/api/v1/setup/status", async () => {
    await delay(50);
    const setupRequired = import.meta.env.VITE_MOCK_SETUP_REQUIRED === "true";
    const registrationEnabled =
      import.meta.env.VITE_MOCK_REGISTRATION_ENABLED !== "false";
    return HttpResponse.json({
      setupRequired,
      hasUsers: !setupRequired,
      registrationEnabled,
    });
  }),

  // Setup initialize - create admin user
  http.post("/api/v1/setup/initialize", async ({ request }) => {
    await delay(500);
    const body = (await request.json()) as {
      username: string;
      email: string;
      password: string;
    };

    return HttpResponse.json({
      accessToken:
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ",
      tokenType: "Bearer",
      expiresIn: 86400,
      user: {
        id: "admin-user-id",
        username: body.username,
        email: body.email,
        role: "admin",
        emailVerified: true,
        permissions: [],
      },
    });
  }),

  // Setup configure settings
  http.patch("/api/v1/setup/settings", async () => {
    await delay(300);
    return HttpResponse.json({
      message: "Settings configured successfully",
    });
  }),

  // Filesystem browse (for library path selection)
  http.get("/api/v1/filesystem/browse", async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const path = url.searchParams.get("path") || "/";

    return HttpResponse.json({
      path,
      entries: [
        { name: "media", path: `${path}/media`, isDirectory: true, size: 0 },
        { name: "home", path: `${path}/home`, isDirectory: true, size: 0 },
        { name: "var", path: `${path}/var`, isDirectory: true, size: 0 },
      ],
    });
  }),

  // Filesystem drives
  http.get("/api/v1/filesystem/drives", async () => {
    await delay(100);
    return HttpResponse.json([
      { name: "/", path: "/", isDirectory: true, size: 0 },
    ]);
  }),
];

// Combine all handlers
export const handlers = [
  ...apiKeysHandlers,
  ...authHandlers,
  ...infoHandlers,
  ...newsHandlers,
  ...libraryHandlers,
  ...seriesHandlers,
  ...bookHandlers,
  ...cleanupHandlers,
  ...collectionsHandlers,
  ...readListsHandlers,
  ...eventHandlers,
  ...metadataHandlers,
  ...pdfCacheHandlers,
  ...settingsHandlers,
  ...sharingTagsHandlers,
  ...usersHandlers,
  ...metricsHandlers,
  ...tasksHandlers,
  ...duplicatesHandlers,
  ...filterPresetsHandlers,
  ...pluginsHandlers,
  ...pluginStorageHandlers,
  ...readingStatsHandlers,
  ...recommendationsHandlers,
  ...releasesHandlers,
  ...userPluginsHandlers,
  ...seriesExportsHandlers,
  ...accessGroupsHandlers,
  ...libraryJobsHandlers,
  ...utilityHandlers,
];

// Re-export individual handlers for selective use
export { apiKeysHandlers } from "./apiKeys";
export { authHandlers } from "./auth";
export { bookHandlers } from "./books";
export { cleanupHandlers } from "./cleanup";
export { collectionsHandlers } from "./collections";
export { duplicatesHandlers } from "./duplicates";
export { eventHandlers } from "./events";
export { filterPresetsHandlers } from "./filterPresets";
export { infoHandlers } from "./info";
export { libraryHandlers } from "./libraries";
export { metadataHandlers } from "./metadata";
export { metricsHandlers } from "./metrics";
export { newsHandlers } from "./news";
export { pdfCacheHandlers } from "./pdfCache";
export { pluginStorageHandlers } from "./pluginStorage";
export { pluginsHandlers } from "./plugins";
export { readingStatsHandlers } from "./readingStats";
export { readListsHandlers } from "./readlists";
export { recommendationsHandlers } from "./recommendations";
export { releasesHandlers } from "./releases";
export { seriesHandlers } from "./series";
export { seriesExportsHandlers } from "./seriesExports";
export { settingsHandlers } from "./settings";
export { sharingTagsHandlers } from "./sharingTags";
export { tasksHandlers } from "./tasks";
export { userPluginsHandlers } from "./userPlugins";
export { usersHandlers } from "./users";
