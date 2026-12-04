/**
 * MSW handlers for library job API endpoints
 */

import { delay, HttpResponse, http } from "msw";
import type { components } from "@/types/api.generated";

type LibraryJobDto = components["schemas"]["LibraryJobDto"];
type FieldGroupDto = components["schemas"]["FieldGroupDto"];
type DryRunResponse = components["schemas"]["DryRunResponse"];

const fieldGroups: FieldGroupDto[] = [
  { id: "ratings", label: "Ratings", fields: ["rating", "ratingCount"] },
  { id: "status", label: "Status", fields: ["status", "totalBookCount"] },
  { id: "descriptive", label: "Descriptive", fields: ["summary", "genres"] },
  { id: "covers", label: "Covers", fields: ["cover"] },
];

// Jobs are kept per library and created on first read, so every library in
// the mock has something to show.
const jobsByLibrary = new Map<string, LibraryJobDto[]>();

const jobsFor = (libraryId: string): LibraryJobDto[] => {
  let jobs = jobsByLibrary.get(libraryId);
  if (!jobs) {
    jobs = [
      {
        id: `${libraryId}-job-ratings`,
        libraryId,
        name: "Nightly ratings refresh",
        enabled: true,
        cronSchedule: "0 3 * * *",
        timezone: null,
        config: {
          type: "metadata_refresh",
          provider: "plugin:metadata-mangabaka",
          scope: "series_only",
          fieldGroups: ["ratings", "status"],
          extraFields: [],
          existingSourceIdsOnly: true,
          maxConcurrency: 4,
          skipRecentlySyncedWithinS: 86400,
        },
        lastRunAt: "2024-06-01T03:00:00Z",
        lastRunStatus: "success",
        lastRunMessage: "Refreshed 42 series",
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-06-01T03:00:05Z",
      },
      {
        id: `${libraryId}-job-covers`,
        libraryId,
        name: "Weekly cover refresh",
        enabled: false,
        cronSchedule: "0 4 * * 0",
        timezone: "Europe/Paris",
        config: {
          type: "metadata_refresh",
          provider: "plugin:metadata-mangabaka",
          scope: "series_and_books",
          fieldGroups: ["covers"],
          bookFieldGroups: ["covers"],
        },
        lastRunAt: null,
        lastRunStatus: null,
        lastRunMessage: null,
        createdAt: "2024-03-01T10:00:00Z",
        updatedAt: "2024-03-01T10:00:00Z",
      },
    ];
    jobsByLibrary.set(libraryId, jobs);
  }
  return jobs;
};

const notFound = () =>
  HttpResponse.json({ error: "Library job not found" }, { status: 404 });

export const libraryJobsHandlers = [
  // Declared apart from the per-library routes: it has no library in its
  // path, and the editor asks for it on every job page.
  http.get("/api/v1/library-jobs/metadata-refresh/field-groups", async () => {
    await delay(50);
    return HttpResponse.json(fieldGroups);
  }),

  http.get("/api/v1/libraries/:libraryId/jobs", async ({ params }) => {
    await delay(100);
    return HttpResponse.json({ jobs: jobsFor(String(params.libraryId)) });
  }),

  http.post(
    "/api/v1/libraries/:libraryId/jobs",
    async ({ params, request }) => {
      await delay(100);
      const libraryId = String(params.libraryId);
      const body = (await request.json()) as Partial<LibraryJobDto>;
      const now = new Date().toISOString();
      const job = {
        ...body,
        id: `${libraryId}-job-${Date.now()}`,
        libraryId,
        enabled: body.enabled ?? true,
        lastRunAt: null,
        lastRunStatus: null,
        lastRunMessage: null,
        createdAt: now,
        updatedAt: now,
      } as LibraryJobDto;
      jobsFor(libraryId).push(job);
      return HttpResponse.json(job, { status: 201 });
    },
  ),

  http.get("/api/v1/libraries/:libraryId/jobs/:jobId", async ({ params }) => {
    await delay(100);
    const job = jobsFor(String(params.libraryId)).find(
      (candidate) => candidate.id === params.jobId,
    );
    return job ? HttpResponse.json(job) : notFound();
  }),

  http.patch(
    "/api/v1/libraries/:libraryId/jobs/:jobId",
    async ({ params, request }) => {
      await delay(100);
      const job = jobsFor(String(params.libraryId)).find(
        (candidate) => candidate.id === params.jobId,
      );
      if (!job) return notFound();
      Object.assign(job, (await request.json()) as Partial<LibraryJobDto>, {
        updatedAt: new Date().toISOString(),
      });
      return HttpResponse.json(job);
    },
  ),

  http.delete(
    "/api/v1/libraries/:libraryId/jobs/:jobId",
    async ({ params }) => {
      await delay(100);
      const jobs = jobsFor(String(params.libraryId));
      const index = jobs.findIndex((job) => job.id === params.jobId);
      if (index === -1) return notFound();
      jobs.splice(index, 1);
      return new HttpResponse(null, { status: 204 });
    },
  ),

  http.post("/api/v1/libraries/:libraryId/jobs/:jobId/run-now", async () => {
    await delay(100);
    return HttpResponse.json({ taskId: `task-${Date.now()}` });
  }),

  http.post("/api/v1/libraries/:libraryId/jobs/:jobId/dry-run", async () => {
    await delay(300);
    const response: DryRunResponse = {
      totalEligible: 42,
      estSkippedNoId: 3,
      estSkippedRecentlySynced: 7,
      planFailure: null,
      sample: [],
    };
    return HttpResponse.json(response);
  }),
];
