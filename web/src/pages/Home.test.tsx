import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUserPreferencesStore } from "@/store/userPreferencesStore";
import { renderWithProviders } from "@/test/utils";
import { Home } from "./Home";

// Mock the RecommendedSection component
vi.mock("@/components/library/RecommendedSection", () => ({
  RecommendedSection: ({
    libraryId,
    layout,
  }: {
    libraryId: string;
    layout?: { id: string; width: string; hidden?: boolean }[];
  }) => (
    <div data-testid="recommended-section">
      Recommended: {libraryId}
      <ol>
        {layout?.map((entry) => (
          <li key={entry.id}>
            {entry.id}:{entry.width}:{entry.hidden ? "hidden" : "shown"}
          </li>
        ))}
      </ol>
    </div>
  ),
}));

describe("Home Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useUserPreferencesStore.setState({ preferences: {}, isLoaded: true });
  });

  const layoutItems = () =>
    screen.getAllByRole("listitem").map((li) => li.textContent);

  it("lays the sections out by default when the user has saved nothing", async () => {
    renderWithProviders(<Home />);

    await screen.findByTestId("recommended-section");
    expect(layoutItems()).toEqual([
      "keep-reading:full:shown",
      "on-deck:full:shown",
      "recently-added-series:half:shown",
      "recently-added-books:half:shown",
      "recently-updated-series:half:shown",
      "recently-read:half:shown",
    ]);
  });

  it("lays the sections out the way the user saved them", async () => {
    useUserPreferencesStore.setState({
      preferences: {
        "home.layout": [
          { id: "recently-read", width: "full", hidden: false },
          { id: "keep-reading", width: "half", hidden: true },
        ],
      },
      isLoaded: true,
    });
    renderWithProviders(<Home />);

    await screen.findByTestId("recommended-section");
    expect(layoutItems().slice(0, 3)).toEqual([
      "recently-read:full:shown",
      "keep-reading:half:hidden",
      "on-deck:full:shown",
    ]);
  });

  it("should render the Home page title", async () => {
    renderWithProviders(<Home />);

    await waitFor(() => {
      expect(screen.getByText("Home")).toBeInTheDocument();
    });
  });

  it("should render RecommendedSection with 'all' libraryId", async () => {
    renderWithProviders(<Home />);

    await waitFor(() => {
      const recommendedSection = screen.getByTestId("recommended-section");
      expect(recommendedSection).toBeInTheDocument();
      expect(recommendedSection).toHaveTextContent("Recommended: all");
    });
  });
});
