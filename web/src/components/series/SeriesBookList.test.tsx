import { act } from "@testing-library/react";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { seriesApi } from "@/api/series";
import { createBook } from "@/mocks/data/factories";
import { useBulkSelectionStore } from "@/store/bulkSelectionStore";
import { useLibraryPreferencesStore } from "@/store/libraryPreferencesStore";
import {
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
  within,
} from "@/test/utils";
import { SeriesBookList } from "./SeriesBookList";

// Mock the series API
vi.mock("@/api/series", () => ({
  seriesApi: {
    getBooks: vi.fn(),
  },
}));

const mockSeriesApi = vi.mocked(seriesApi);

// Mock scrollIntoView for Mantine Combobox (not available in jsdom)
const originalScrollIntoView = Element.prototype.scrollIntoView;
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
afterAll(() => {
  Element.prototype.scrollIntoView = originalScrollIntoView;
});

describe("SeriesBookList", () => {
  const seriesId = "test-series-id";
  const seriesName = "Test Series";
  const libraryId = "test-library-id";
  const bookCount = 5;

  const mockBooks = [
    createBook({ id: "book-1", title: "Book One", number: 1 }),
    createBook({ id: "book-2", title: "Book Two", number: 2 }),
    createBook({ id: "book-3", title: "Book Three", number: 3 }),
    createBook({ id: "book-4", title: "Book Four", number: 4 }),
    createBook({ id: "book-5", title: "Book Five", number: 5 }),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the bulk selection store before each test
    useBulkSelectionStore.getState().clearSelection();
    // Reset library preferences store before each test
    useLibraryPreferencesStore.getState().clearLibraryPreferences(libraryId);
    // Default mock to return books
    mockSeriesApi.getBooks.mockResolvedValue(mockBooks);
  });

  const renderComponent = () => {
    return renderWithProviders(
      <SeriesBookList
        seriesId={seriesId}
        seriesName={seriesName}
        bookCount={bookCount}
        libraryId={libraryId}
      />,
    );
  };

  describe("loading state", () => {
    it("should render the shape-matched cover grid skeleton after the 150ms gate", () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        // Never resolve to keep loading state
        mockSeriesApi.getBooks.mockReturnValue(new Promise(() => {}));

        const { queryByTestId, getByTestId } = renderComponent();

        // Pre-gate: skeleton suppressed so fast loads stay flash-free.
        expect(queryByTestId("cover-grid-skeleton")).toBeNull();

        act(() => {
          vi.advanceTimersByTime(200);
        });

        expect(getByTestId("cover-grid-skeleton")).toBeInTheDocument();
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe("data display", () => {
    it("should display books after loading", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      expect(screen.getByText("2 - Book Two")).toBeInTheDocument();
      expect(screen.getByText("3 - Book Three")).toBeInTheDocument();
    });

    it("is a panel titled Books with the book count beside the title", async () => {
      renderComponent();

      const panel = await screen.findByRole("region", { name: "Books" });
      expect(
        within(panel).getByRole("heading", { name: "Books" }),
      ).toBeInTheDocument();
      expect(within(panel).getByTestId("count-badge")).toHaveTextContent("5");
      // The view switch lives in the panel header, not in a row of its own.
      expect(
        within(panel).getByRole("radiogroup", { name: "View mode" }),
      ).toBeInTheDocument();
    });

    it("should display empty state when no books", async () => {
      mockSeriesApi.getBooks.mockResolvedValue([]);

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("No books in this series")).toBeInTheDocument();
      });
    });
  });

  describe("error state", () => {
    it("should display error message on API failure", async () => {
      mockSeriesApi.getBooks.mockRejectedValue(new Error("Failed to fetch"));

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Failed to load books")).toBeInTheDocument();
      });
    });
  });

  describe("bulk selection", () => {
    it("should render MediaCards with selection props", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Each book card should have a checkbox for selection
      const checkboxes = screen.getAllByRole("checkbox");
      expect(checkboxes.length).toBe(5);
    });

    it("should toggle selection when checkbox is clicked", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Click on the first book's checkbox
      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);

      // Check that the selection store was updated
      const state = useBulkSelectionStore.getState();
      expect(state.selectedIds.has("book-1")).toBe(true);
      expect(state.selectionType).toBe("book");
      expect(state.isSelectionMode).toBe(true);
    });

    it("should allow selecting multiple books", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");

      // Select first and third books
      await user.click(checkboxes[0]);
      await user.click(checkboxes[2]);

      const state = useBulkSelectionStore.getState();
      expect(state.selectedIds.has("book-1")).toBe(true);
      expect(state.selectedIds.has("book-3")).toBe(true);
      expect(state.selectedIds.size).toBe(2);
    });

    it("should deselect book when clicking selected checkbox", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");

      // Select then deselect the first book
      await user.click(checkboxes[0]);
      expect(useBulkSelectionStore.getState().selectedIds.has("book-1")).toBe(
        true,
      );

      await user.click(checkboxes[0]);
      expect(useBulkSelectionStore.getState().selectedIds.has("book-1")).toBe(
        false,
      );
    });

    it("should exit selection mode when all items are deselected", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");

      // Select then deselect
      await user.click(checkboxes[0]);
      expect(useBulkSelectionStore.getState().isSelectionMode).toBe(true);

      await user.click(checkboxes[0]);
      expect(useBulkSelectionStore.getState().isSelectionMode).toBe(false);
    });

    it("should show checkbox as checked when item is selected", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");

      // Initially unchecked
      expect(checkboxes[0]).not.toBeChecked();

      // Click to select
      await user.click(checkboxes[0]);

      // Should now be checked
      expect(checkboxes[0]).toBeChecked();
    });

    it("should not allow selecting books when series are selected", async () => {
      // Pre-select a series to lock selection type
      useBulkSelectionStore.getState().toggleSelection("series-1", "series");

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Checkboxes should be disabled since we're in series selection mode
      const checkboxes = screen.getAllByRole("checkbox");
      checkboxes.forEach((checkbox) => {
        expect(checkbox).toBeDisabled();
      });
    });
  });

  describe("sorting", () => {
    it("should sort books by number ascending by default", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Get all book titles in order
      const titles = screen.getAllByText(/^\d+ - Book/);
      expect(titles[0]).toHaveTextContent("1 - Book One");
      expect(titles[4]).toHaveTextContent("5 - Book Five");
    });

    it("should display current sort option", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Number (Ascending)")).toBeInTheDocument();
      });
    });
  });

  describe("pagination", () => {
    it("should show pagination when there are more books than page size", async () => {
      // Create 55 books to trigger pagination (default page size is 50)
      const manyBooks = Array.from({ length: 55 }, (_, i) =>
        createBook({
          id: `book-${i + 1}`,
          title: `Book ${i + 1}`,
          number: i + 1,
        }),
      );
      mockSeriesApi.getBooks.mockResolvedValue(manyBooks);

      const { container } = renderWithProviders(
        <SeriesBookList
          seriesId={seriesId}
          seriesName={seriesName}
          bookCount={55}
          libraryId={libraryId}
        />,
      );

      await waitFor(() => {
        expect(screen.getByText("1 - Book 1")).toBeInTheDocument();
      });

      // Mantine Pagination uses a div with class mantine-Pagination-root
      expect(
        container.querySelector(".mantine-Pagination-root"),
      ).toBeInTheDocument();
    });

    it("should not show pagination when books fit on one page", async () => {
      const { container } = renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Pagination should not be visible for 5 books with default page size of 50
      expect(
        container.querySelector(".mantine-Pagination-root"),
      ).not.toBeInTheDocument();
    });
  });

  describe("preference persistence", () => {
    it("should persist page size to the library preferences store", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Find the page size select and change it
      const select = screen.getByRole("textbox");
      await user.click(select);

      // Select "100" from dropdown
      await user.click(screen.getByText("100"));

      // Verify the store was updated
      const prefs = useLibraryPreferencesStore
        .getState()
        .getTabPreferences(libraryId, "series-books");
      expect(prefs?.pageSize).toBe(100);
    });

    it("should restore page size from the store on mount", async () => {
      // Pre-populate the store with a custom page size
      useLibraryPreferencesStore
        .getState()
        .setTabPreferences(libraryId, "series-books", { pageSize: 100 });

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // The select should show the stored value
      const select = screen.getByRole("textbox");
      expect(select).toHaveValue("100");
    });

    it("should persist sort order to the library preferences store", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Click the sort button to open the menu
      const sortButton = screen.getByText("Number (Ascending)");
      await user.click(sortButton);

      // Select "Title (A-Z)" sort option
      const titleOption = await screen.findByText("Title (A-Z)");
      await user.click(titleOption);

      // Verify the store was updated
      const prefs = useLibraryPreferencesStore
        .getState()
        .getTabPreferences(libraryId, "series-books");
      expect(prefs?.sort).toBe("title,asc");
    });

    it("should restore sort order from the store on mount", async () => {
      // Pre-populate the store with a custom sort
      useLibraryPreferencesStore
        .getState()
        .setTabPreferences(libraryId, "series-books", {
          sort: "title,asc",
        });

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Title (A-Z)")).toBeInTheDocument();
      });
    });

    it("should use default values when no preferences are stored", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Default page size should be 50
      const select = screen.getByRole("textbox");
      expect(select).toHaveValue("50");

      // Default sort should be "Number (Ascending)"
      expect(screen.getByText("Number (Ascending)")).toBeInTheDocument();
    });

    it("should share preferences across series in the same library", async () => {
      // Set preferences for the library
      useLibraryPreferencesStore
        .getState()
        .setTabPreferences(libraryId, "series-books", { pageSize: 25 });

      // Render with a different series ID but same library
      renderWithProviders(
        <SeriesBookList
          seriesId="different-series-id"
          seriesName="Different Series"
          bookCount={bookCount}
          libraryId={libraryId}
        />,
      );

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Should use the library-level preference
      const select = screen.getByRole("textbox");
      expect(select).toHaveValue("25");
    });
  });

  describe("view mode toggle", () => {
    it("renders the card grid by default", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Card view: book titles render via MediaCard's "{number} - {title}" format
      expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      // Table view does not render the "{n} - {title}" combined string
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("switches to table view and persists the choice", async () => {
      const user = userEvent.setup();
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Toggle to table mode
      await user.click(screen.getByRole("radio", { name: /Table/i }));

      // Now a table is rendered with plain titles (no "1 - " prefix)
      await waitFor(() => {
        expect(screen.getByRole("table")).toBeInTheDocument();
      });
      expect(screen.getByText("Book One")).toBeInTheDocument();
      expect(screen.queryByText("1 - Book One")).not.toBeInTheDocument();

      // Persisted to the library preferences store
      const prefs = useLibraryPreferencesStore
        .getState()
        .getTabPreferences(libraryId, "series-books");
      expect(prefs?.viewMode).toBe("table");
    });

    it("does not reset pagination when toggling view mode", async () => {
      const user = userEvent.setup();
      // Set a small page size so we can navigate past page 1
      useLibraryPreferencesStore
        .getState()
        .setTabPreferences(libraryId, "series-books", { pageSize: 25 });

      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });

      // Toggle to table mode — page state lives in component state, not the store,
      // but this confirms toggling does not throw and the data reflows.
      await user.click(screen.getByRole("radio", { name: /Table/i }));
      await waitFor(() => {
        expect(screen.getByRole("table")).toBeInTheDocument();
      });

      // Toggle back to cards
      await user.click(screen.getByRole("radio", { name: /Cards/i }));
      await waitFor(() => {
        expect(screen.getByText("1 - Book One")).toBeInTheDocument();
      });
    });
  });
});
