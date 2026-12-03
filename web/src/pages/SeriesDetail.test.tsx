import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { seriesApi } from "@/api/series";
import { useAuthStore } from "@/store/authStore";
import { renderWithProviders, screen, within } from "@/test/utils";
import { SeriesDetail } from "./SeriesDetail";

// This file is about how the page is laid out. Everything that fetches on
// its own is stubbed so the test needs only the series itself.
vi.mock("@/api/series", () => ({
  seriesApi: { getFull: vi.fn(), getBooks: vi.fn() },
}));
vi.mock("@/api/settings", () => ({
  settingsApi: { getPublicSettings: vi.fn(() => Promise.resolve({})) },
}));
vi.mock("@/api/sharingTags", () => ({
  sharingTagsApi: { getForSeries: vi.fn(() => Promise.resolve([])) },
}));
vi.mock("@/api/plugins", () => ({
  pluginsApi: { getActions: vi.fn(() => Promise.resolve({ actions: [] })) },
  pluginActionsApi: {},
}));
vi.mock("@/hooks/useSeriesTracking", () => ({
  useSeriesTracking: () => ({ data: undefined }),
}));
vi.mock("@/hooks/useReleaseTrackingApplicability", () => ({
  useReleaseTrackingApplicability: () => ({ data: { applicable: false } }),
}));
vi.mock("@/components/series", async (original) => ({
  ...(await original<typeof import("@/components/series")>()),
  SeriesBookList: () => <div data-testid="book-list" />,
  TrackingPanel: () => null,
  SeriesReleasesPanel: () => null,
  SeriesRating: () => <span>your rating</span>,
  CommunityRating: () => null,
  SeriesInfoModal: () => null,
  SeriesMetadataEditModal: () => null,
  PluginWebLinks: () => null,
  CustomMetadataDisplay: () => null,
}));
vi.mock("@/components/reading/ReadHistorySection", () => ({
  ReadHistorySection: () => null,
}));
vi.mock("@/components/WantToReadButton", () => ({
  WantToReadButton: () => null,
}));
vi.mock("@/components/collections/AddToCollectionButton", () => ({
  AddToCollectionButton: () => null,
}));
vi.mock("@/components/offline/SeriesDownloadButton", () => ({
  SeriesDownloadButton: () => null,
}));
vi.mock("@/components/library/BulkSelectionToolbar", () => ({
  BulkSelectionToolbar: () => null,
}));
vi.mock("@/components/metadata", () => ({ MetadataApplyFlow: () => null }));
// Feeds the stubbed custom-metadata block; the fixture below is not a
// complete series, so it is not run through the real transform.
vi.mock("@/utils/templateUtils", async (original) => ({
  ...(await original<typeof import("@/utils/templateUtils")>()),
  transformFullSeriesToSeriesContext: () => ({}),
}));

const series = (overrides: Record<string, unknown> = {}) => ({
  id: "s1",
  libraryId: "lib-1",
  libraryName: "Manga",
  bookCount: 27,
  unreadCount: 24,
  readCount: 0,
  tracked: false,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  alternateTitles: [],
  externalIds: [],
  externalLinks: [],
  externalRatings: [],
  genres: [{ id: "g1", name: "Historical" }],
  tags: [],
  metadata: {
    title: "Vinland Saga",
    summary: "A saga of vikings.",
    publisher: "Kodansha",
    authors: [],
  },
  ...overrides,
});

const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/series/:seriesId" element={<SeriesDetail />} />
    </Routes>,
    { initialEntries: ["/series/s1"] },
  );

describe("SeriesDetail layout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: "1",
        username: "reader",
        email: "reader@example.com",
        role: "reader",
        emailVerified: true,
        permissions: [],
      },
      token: "token",
      isAuthenticated: true,
    });
    vi.mocked(seriesApi.getBooks).mockResolvedValue([]);
  });

  it("opens with a hero panel carrying the heading, figures and progress", async () => {
    vi.mocked(seriesApi.getFull).mockResolvedValue(series() as never);
    renderPage();

    const hero = await screen.findByRole("region", { name: "Vinland Saga" });
    expect(
      within(hero).getByRole("heading", { level: 1, name: "Vinland Saga" }),
    ).toBeInTheDocument();
    expect(
      within(hero)
        .getAllByRole("term")
        .map((t) => t.textContent),
    ).toEqual(["Books", "Read", "Unread"]);
    expect(
      within(hero).getByRole("progressbar", { name: "3 of 27 books read" }),
    ).toHaveAttribute("aria-valuenow", "11");
    expect(within(hero).getByText("Historical")).toBeInTheDocument();
  });

  it("shows Summary, Details and Ratings as titled panels", async () => {
    vi.mocked(seriesApi.getFull).mockResolvedValue(series() as never);
    renderPage();

    expect(
      await screen.findByRole("region", { name: "Summary" }),
    ).toHaveTextContent("A saga of vikings.");
    expect(screen.getByRole("region", { name: "Details" })).toHaveTextContent(
      "Kodansha",
    );
    expect(screen.getByRole("region", { name: "Ratings" })).toHaveTextContent(
      "your rating",
    );
    expect(screen.getByTestId("book-list")).toBeInTheDocument();
  });

  it("leaves out the Summary panel when the series has none", async () => {
    vi.mocked(seriesApi.getFull).mockResolvedValue(
      series({ metadata: { title: "Vinland Saga", authors: [] } }) as never,
    );
    renderPage();

    await screen.findByRole("region", { name: "Vinland Saga" });
    expect(
      screen.queryByRole("region", { name: "Summary" }),
    ).not.toBeInTheDocument();
  });

  it("leaves out progress when the unread count is unknown", async () => {
    vi.mocked(seriesApi.getFull).mockResolvedValue(
      series({ unreadCount: null }) as never,
    );
    renderPage();

    await screen.findByRole("region", { name: "Vinland Saga" });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("offers Edit metadata in the Details header only to someone who can edit", async () => {
    vi.mocked(seriesApi.getFull).mockResolvedValue(series() as never);
    renderPage();

    const details = await screen.findByRole("region", { name: "Details" });
    expect(
      within(details).queryByRole("button", { name: "Edit metadata" }),
    ).not.toBeInTheDocument();
  });
});
