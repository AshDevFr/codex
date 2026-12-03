import { Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { booksApi } from "@/api/books";
import { useAuthStore } from "@/store/authStore";
import { renderWithProviders, screen, within } from "@/test/utils";
import { BookDetail } from "./BookDetail";

// This file is about how the page is laid out. Everything that fetches on
// its own is stubbed so the test needs only the book itself.
vi.mock("@/api/books", () => ({
  booksApi: {
    getFull: vi.fn(),
    getAdjacent: vi.fn(() => Promise.resolve({})),
    listExternalIds: vi.fn(() => Promise.resolve([])),
    listExternalLinks: vi.fn(() => Promise.resolve([])),
  },
}));
vi.mock("@/api/series", () => ({
  // Never resolves: the template-rendered custom block needs the parent
  // series and is not what this file looks at.
  seriesApi: { getFull: vi.fn(() => new Promise(() => {})) },
}));
vi.mock("@/api/settings", () => ({
  settingsApi: { getPublicSettings: vi.fn(() => Promise.resolve({})) },
}));
vi.mock("@/api/plugins", () => ({
  pluginsApi: { getActions: vi.fn(() => Promise.resolve({ actions: [] })) },
  pluginActionsApi: {},
}));
vi.mock("@/components/book", async (original) => ({
  ...(await original<typeof import("@/components/book")>()),
  BookInfoModal: () => null,
}));
vi.mock("@/components/books/BookMetadataEditModal", () => ({
  BookMetadataEditModal: () => null,
}));
vi.mock("@/components/metadata", () => ({ MetadataApplyFlow: () => null }));
vi.mock("@/components/offline/DownloadButton", () => ({
  DownloadButton: () => null,
}));
vi.mock("@/components/reading/ReadHistorySection", () => ({
  ReadHistorySection: () => null,
}));
vi.mock("@/components/readlists/AddToReadListButton", () => ({
  AddToReadListButton: () => null,
}));
vi.mock("@/components/WantToReadButton", () => ({
  WantToReadButton: () => null,
}));

const book = (overrides: Record<string, unknown> = {}) => ({
  id: "b1",
  libraryId: "lib-1",
  libraryName: "Manga",
  seriesId: "s1",
  seriesName: "Vinland Saga",
  title: "The Beginning",
  number: 1,
  pageCount: 212,
  fileFormat: "cbz",
  fileSize: 88080384,
  fileHash: "abc123",
  path: "/library/manga/vinland/v01.cbz",
  deleted: false,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  genres: [{ id: "g1", name: "Historical" }],
  tags: [],
  metadata: {
    summary: "Thorfinn sets out.",
    publisher: "Kodansha",
    year: 2005,
    languageIso: "ja",
    authors: [],
  },
  ...overrides,
});

const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/books/:bookId" element={<BookDetail />} />
    </Routes>,
    { initialEntries: ["/books/b1"] },
  );

describe("BookDetail layout", () => {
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
  });

  it("opens with a hero panel carrying the heading and the headline figures", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(book() as never);
    renderPage();

    const hero = await screen.findByRole("region", {
      name: "1 - The Beginning",
    });
    expect(
      within(hero).getByRole("heading", {
        level: 1,
        name: "1 - The Beginning",
      }),
    ).toBeInTheDocument();
    expect(
      within(hero)
        .getAllByRole("term")
        .map((t) => t.textContent),
    ).toEqual(["Pages", "Size", "Year", "Language"]);
    expect(within(hero).getByText("212")).toBeInTheDocument();
    expect(within(hero).getByText("84.00 MB")).toBeInTheDocument();
    expect(within(hero).getByText("Japanese")).toBeInTheDocument();
    expect(within(hero).getByText("Historical")).toBeInTheDocument();
  });

  it("leaves year and language tiles out when the book has neither", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(
      book({ metadata: { authors: [] } }) as never,
    );
    renderPage();

    const hero = await screen.findByRole("region", {
      name: "1 - The Beginning",
    });
    expect(
      within(hero)
        .getAllByRole("term")
        .map((t) => t.textContent),
    ).toEqual(["Pages", "Size"]);
  });

  it("shows no progress bar for a book never opened", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(book() as never);
    renderPage();

    await screen.findByRole("region", { name: "1 - The Beginning" });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows progress by page for a book in progress", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(
      book({ readProgress: { currentPage: 53, completed: false } }) as never,
    );
    renderPage();

    expect(
      await screen.findByRole("progressbar", { name: "Page 53 of 212" }),
    ).toHaveAttribute("aria-valuenow", "25");
  });

  it("shows Summary, Details and File as titled panels", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(book() as never);
    renderPage();

    expect(
      await screen.findByRole("region", { name: "Summary" }),
    ).toHaveTextContent("Thorfinn sets out.");
    expect(screen.getByRole("region", { name: "Details" })).toHaveTextContent(
      "Kodansha",
    );
    const file = screen.getByRole("region", { name: "File" });
    expect(file).toHaveTextContent("v01.cbz");
    expect(file).toHaveTextContent("abc123");
  });

  it("renders neither Summary nor Details for a book with no metadata", async () => {
    vi.mocked(booksApi.getFull).mockResolvedValue(
      book({ metadata: { authors: [] }, genres: [] }) as never,
    );
    renderPage();

    await screen.findByRole("region", { name: "File" });
    expect(
      screen.queryByRole("region", { name: "Summary" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Details" }),
    ).not.toBeInTheDocument();
  });
});
