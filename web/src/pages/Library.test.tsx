import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { librariesApi } from "@/api/libraries";
import { renderWithProviders } from "@/test/utils";
import { LibraryPage } from "./Library";

// Mock the API
vi.mock("@/api/libraries", () => ({
  librariesApi: {
    getById: vi.fn(),
  },
}));

// Mock the section components
vi.mock("@/components/library/RecommendedSection", () => ({
  RecommendedSection: ({ libraryId }: { libraryId: string }) => (
    <div data-testid="recommended-section">Recommended: {libraryId}</div>
  ),
}));

vi.mock("@/components/library/SeriesSection", () => ({
  SeriesSection: ({ libraryId }: { libraryId: string }) => (
    <div data-testid="series-section">Series: {libraryId}</div>
  ),
}));

vi.mock("@/components/library/BooksSection", () => ({
  BooksSection: ({ libraryId }: { libraryId: string }) => (
    <div data-testid="books-section">Books: {libraryId}</div>
  ),
}));

vi.mock("@/components/library/ReadingFeedSection", () => ({
  ReadingFeedSection: ({
    libraryId,
    feed,
  }: {
    libraryId: string;
    feed: string;
  }) => (
    <div data-testid={`reading-feed-${feed}`}>
      {feed}: {libraryId}
    </div>
  ),
}));

const renderWithRouter = (initialPath: string) => {
  return renderWithProviders(
    <Routes>
      <Route path="/libraries/:libraryId/*" element={<LibraryPage />} />
    </Routes>,
    { initialEntries: [initialPath] },
  );
};

describe("LibraryPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render library name for specific library", async () => {
    const mockLibrary = {
      id: "lib-123",
      name: "Test Library",
      path: "/test/path",
      isActive: true,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
      bookStrategy: "filename" as const,
      defaultReadingDirection: "ltr",
      numberStrategy: "filename" as const,
      seriesStrategy: "flat" as const,
    };

    vi.mocked(librariesApi.getById).mockResolvedValue(mockLibrary);

    renderWithRouter("/libraries/lib-123/recommended");

    await waitFor(() => {
      expect(screen.getByText("Test Library")).toBeInTheDocument();
    });
  });

  it("titles the page with the library name as its top-level heading", async () => {
    vi.mocked(librariesApi.getById).mockResolvedValue({
      id: "lib-123",
      name: "Test Library",
      path: "/test/path",
      isActive: true,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
      bookStrategy: "filename" as const,
      defaultReadingDirection: "ltr",
      numberStrategy: "filename" as const,
      seriesStrategy: "flat" as const,
    });

    renderWithRouter("/libraries/lib-123/recommended");

    expect(
      await screen.findByRole("heading", { level: 1, name: "Test Library" }),
    ).toBeInTheDocument();
  });

  it("offers no library options on the all-libraries view", async () => {
    renderWithRouter("/libraries/all/series");

    await screen.findByRole("heading", { level: 1, name: "All Libraries" });
    expect(
      screen.queryByRole("button", { name: "Library options" }),
    ).not.toBeInTheDocument();
  });

  it("should render 'All Libraries' for all libraries view", async () => {
    renderWithRouter("/libraries/all/series");

    await waitFor(() => {
      expect(screen.getByText("All Libraries")).toBeInTheDocument();
    });
  });

  it("should render recommended tab for specific library", async () => {
    const mockLibrary = {
      id: "lib-123",
      name: "Test Library",
      path: "/test/path",
      isActive: true,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
      bookStrategy: "filename" as const,
      defaultReadingDirection: "ltr",
      numberStrategy: "filename" as const,
      seriesStrategy: "flat" as const,
    };

    vi.mocked(librariesApi.getById).mockResolvedValue(mockLibrary);

    renderWithRouter("/libraries/lib-123/recommended");

    await waitFor(() => {
      expect(screen.getByTestId("recommended-section")).toBeInTheDocument();
    });
  });

  it("should NOT render recommended tab for all libraries view", async () => {
    renderWithRouter("/libraries/all/recommended");

    await waitFor(() => {
      expect(screen.getByText("All Libraries")).toBeInTheDocument();
    });

    expect(screen.queryByTestId("recommended-section")).not.toBeInTheDocument();
  });

  it("should render series tab when navigating to series", async () => {
    renderWithRouter("/libraries/all/series");

    await waitFor(() => {
      expect(screen.getByTestId("series-section")).toBeInTheDocument();
    });
  });

  it("should render books tab when navigating to books", async () => {
    renderWithRouter("/libraries/all/books");

    await waitFor(() => {
      expect(screen.getByTestId("books-section")).toBeInTheDocument();
    });
  });

  it("should render the keep-reading feed when navigating to keep-reading", async () => {
    renderWithRouter("/libraries/all/keep-reading");

    await waitFor(() => {
      expect(
        screen.getByTestId("reading-feed-in-progress"),
      ).toBeInTheDocument();
    });
  });

  it("should render the on-deck feed when navigating to on-deck", async () => {
    renderWithRouter("/libraries/all/on-deck");

    await waitFor(() => {
      expect(screen.getByTestId("reading-feed-on-deck")).toBeInTheDocument();
    });
  });

  it("should render the keep-reading feed for a specific library", async () => {
    const mockLibrary = {
      id: "lib-123",
      name: "Test Library",
      path: "/test/path",
      isActive: true,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
      bookStrategy: "filename" as const,
      defaultReadingDirection: "ltr",
      numberStrategy: "filename" as const,
      seriesStrategy: "flat" as const,
    };

    vi.mocked(librariesApi.getById).mockResolvedValue(mockLibrary);

    renderWithRouter("/libraries/lib-123/keep-reading");

    await waitFor(() => {
      expect(screen.getByTestId("reading-feed-in-progress")).toHaveTextContent(
        "in-progress: lib-123",
      );
    });
  });

  it("should not fetch library data for all libraries view", async () => {
    renderWithRouter("/libraries/all/series");

    await waitFor(() => {
      expect(screen.getByText("All Libraries")).toBeInTheDocument();
    });

    expect(librariesApi.getById).not.toHaveBeenCalled();
  });

  it("should fetch library data for specific library", async () => {
    const mockLibrary = {
      id: "lib-123",
      name: "Test Library",
      path: "/test/path",
      isActive: true,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
      bookStrategy: "filename" as const,
      defaultReadingDirection: "ltr",
      numberStrategy: "filename" as const,
      seriesStrategy: "flat" as const,
    };

    vi.mocked(librariesApi.getById).mockResolvedValue(mockLibrary);

    renderWithRouter("/libraries/lib-123/recommended");

    await waitFor(() => {
      expect(librariesApi.getById).toHaveBeenCalledWith("lib-123");
    });
  });
});
