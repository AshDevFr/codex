import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { booksApi } from "@/api/books";
import { seriesApi } from "@/api/series";
import { createBook, createSeries } from "@/mocks/data/factories";
import { renderWithProviders, screen, within } from "@/test/utils";
import type { Book, PaginatedResponse, Series } from "@/types";
import { RecommendedSection } from "./RecommendedSection";

vi.mock("@/api/books", () => ({
  booksApi: {
    getInProgress: vi.fn(),
    getOnDeck: vi.fn(),
    getRecentlyAdded: vi.fn(),
    getRecentlyRead: vi.fn(),
  },
}));

vi.mock("@/api/series", () => ({
  seriesApi: {
    getRecentlyAdded: vi.fn(),
    getRecentlyUpdated: vi.fn(),
  },
}));

function makeBook(id: string, title: string): Book {
  return createBook({ id, title }) as Book;
}

function page(books: Book[], total: number): PaginatedResponse<Book> {
  return {
    data: books,
    page: 1,
    pageSize: 50,
    total,
    totalPages: 1,
    links: {},
  } as PaginatedResponse<Book>;
}

describe("RecommendedSection - See all links", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(booksApi.getRecentlyAdded).mockResolvedValue(page([], 0));
    vi.mocked(booksApi.getRecentlyRead).mockResolvedValue([]);
    vi.mocked(seriesApi.getRecentlyAdded).mockResolvedValue([]);
    vi.mocked(seriesApi.getRecentlyUpdated).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a 'See all' link on Keep Reading when there are more than the carousel shows", async () => {
    vi.mocked(booksApi.getInProgress).mockResolvedValue(
      page([makeBook("b1", "Reading One")], 25),
    );
    vi.mocked(booksApi.getOnDeck).mockResolvedValue(page([], 0));

    renderWithProviders(<RecommendedSection libraryId="all" />, {
      initialEntries: ["/libraries/all/recommended"],
    });

    const link = await screen.findByRole("link", { name: /see all/i });
    expect(link).toHaveAttribute("href", "/libraries/all/keep-reading");
  });

  it("does not show a 'See all' link when the feed fits within the carousel", async () => {
    vi.mocked(booksApi.getInProgress).mockResolvedValue(
      page([makeBook("b1", "Reading One")], 5),
    );
    vi.mocked(booksApi.getOnDeck).mockResolvedValue(page([], 0));

    renderWithProviders(<RecommendedSection libraryId="all" />, {
      initialEntries: ["/libraries/all/recommended"],
    });

    // Wait for the carousel to render before asserting the link is absent.
    expect(await screen.findByText(/Reading One/)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /see all/i }),
    ).not.toBeInTheDocument();
  });

  it("points the On Deck 'See all' link at the scoped on-deck route", async () => {
    vi.mocked(booksApi.getInProgress).mockResolvedValue(page([], 0));
    vi.mocked(booksApi.getOnDeck).mockResolvedValue(
      page([makeBook("b2", "Next Up")], 40),
    );

    renderWithProviders(<RecommendedSection libraryId="lib-9" />, {
      initialEntries: ["/libraries/lib-9/recommended"],
    });

    const link = await screen.findByRole("link", { name: /see all/i });
    expect(link).toHaveAttribute("href", "/libraries/lib-9/on-deck");
  });
});

describe("RecommendedSection - panels and layout", () => {
  const series = (id: string, title: string) =>
    createSeries({ id, title }) as Series;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(booksApi.getInProgress).mockResolvedValue(
      page([makeBook("b1", "Reading One")], 42),
    );
    vi.mocked(booksApi.getOnDeck).mockResolvedValue(
      page([makeBook("b2", "Next Up")], 3),
    );
    vi.mocked(booksApi.getRecentlyAdded).mockResolvedValue(
      page([makeBook("b3", "Fresh Book")], 1),
    );
    vi.mocked(booksApi.getRecentlyRead).mockResolvedValue([
      makeBook("b4", "Finished Book"),
    ]);
    vi.mocked(seriesApi.getRecentlyAdded).mockResolvedValue([
      series("s1", "Fresh Series"),
    ]);
    vi.mocked(seriesApi.getRecentlyUpdated).mockResolvedValue([
      series("s2", "Updated Series"),
    ]);
  });

  const panelNames = () =>
    screen
      .getAllByRole("region")
      .map((el) => el.getAttribute("aria-labelledby"))
      .map((id) => (id ? document.getElementById(id)?.textContent : null));

  it("renders each feed as a panel in the default order", async () => {
    renderWithProviders(<RecommendedSection libraryId="all" />);
    await screen.findByRole("region", { name: "Recently Read" });

    expect(panelNames()).toEqual([
      "Keep Reading",
      "On Deck",
      "Recently Added Series",
      "Recently Added Books",
      "Recently Updated Series",
      "Recently Read",
    ]);
  });

  it("pairs the two recently-added feeds and gives every other feed its own row", async () => {
    renderWithProviders(<RecommendedSection libraryId="all" />);
    await screen.findByRole("region", { name: "Recently Read" });

    const rows = screen
      .getAllByTestId("home-row")
      .map((row) => [
        row.getAttribute("data-columns"),
        within(row).getAllByRole("region").length,
      ]);
    expect(rows).toEqual([
      ["1", 1],
      ["1", 1],
      ["2", 2],
      ["1", 1],
      ["1", 1],
    ]);
  });

  it("gives a half its whole row when its partner has nothing to show, leaving no gap", async () => {
    vi.mocked(seriesApi.getRecentlyAdded).mockResolvedValue([]);
    renderWithProviders(<RecommendedSection libraryId="all" />);
    await screen.findByRole("region", { name: "Recently Read" });

    expect(
      screen.queryByRole("region", { name: "Recently Added Series" }),
    ).not.toBeInTheDocument();

    const rowOf = (name: string) =>
      screen.getByRole("region", { name }).closest('[data-testid="home-row"]');
    // Its partner is gone, so the remaining half widens to the full row
    // instead of sitting beside an empty column, and it does not borrow
    // the full-width section below as a new partner.
    expect(rowOf("Recently Added Books")).toHaveAttribute("data-columns", "1");
    expect(rowOf("Recently Added Books")).not.toBe(
      rowOf("Recently Updated Series"),
    );
    expect(rowOf("Recently Updated Series")).toHaveAttribute(
      "data-columns",
      "1",
    );
  });

  it("shows the total on feeds that report one and no count on the others", async () => {
    renderWithProviders(<RecommendedSection libraryId="all" />);
    await screen.findByRole("region", { name: "Recently Read" });

    const badge = (name: string) =>
      within(screen.getByRole("region", { name })).queryByTestId("count-badge");
    expect(badge("Keep Reading")).toHaveTextContent("42");
    expect(badge("On Deck")).toHaveTextContent("3");
    // These feeds return a capped list with no total; showing the cap as
    // if it were a count would be wrong.
    expect(badge("Recently Added Series")).toBeNull();
    expect(badge("Recently Updated Series")).toBeNull();
    expect(badge("Recently Read")).toBeNull();
  });

  it("follows a layout passed in by the caller", async () => {
    renderWithProviders(
      <RecommendedSection
        libraryId="all"
        layout={[
          { id: "recently-read", width: "full" },
          { id: "keep-reading", width: "half" },
          { id: "on-deck", width: "half" },
        ]}
      />,
    );
    await screen.findByRole("region", { name: "Recently Read" });

    expect(panelNames()).toEqual(["Recently Read", "Keep Reading", "On Deck"]);
  });

  it("neither shows nor fetches a hidden section", async () => {
    renderWithProviders(
      <RecommendedSection
        libraryId="all"
        layout={[
          { id: "keep-reading", width: "full" },
          { id: "on-deck", width: "full", hidden: true },
          { id: "recently-updated-series", width: "half", hidden: true },
          { id: "recently-read", width: "half" },
        ]}
      />,
    );
    await screen.findByRole("region", { name: "Recently Read" });

    expect(panelNames()).toEqual(["Keep Reading", "Recently Read"]);
    expect(booksApi.getOnDeck).not.toHaveBeenCalled();
    expect(seriesApi.getRecentlyUpdated).not.toHaveBeenCalled();
    // Left out of the layout altogether: not fetched either.
    expect(booksApi.getRecentlyAdded).not.toHaveBeenCalled();
    expect(seriesApi.getRecentlyAdded).not.toHaveBeenCalled();
    expect(booksApi.getInProgress).toHaveBeenCalled();
  });

  it("gives a half-width section the whole row when its neighbour is hidden", async () => {
    renderWithProviders(
      <RecommendedSection
        libraryId="all"
        layout={[
          { id: "recently-added-series", width: "half" },
          { id: "recently-added-books", width: "half", hidden: true },
          { id: "keep-reading", width: "full" },
        ]}
      />,
    );
    await screen.findByRole("region", { name: "Keep Reading" });

    expect(
      screen
        .getAllByTestId("home-row")
        .map((row) => row.getAttribute("data-columns")),
    ).toEqual(["1", "1"]);
  });
});
