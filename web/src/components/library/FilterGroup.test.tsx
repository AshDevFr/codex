import { IconCategory } from "@tabler/icons-react";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent, within } from "@/test/utils";
import type { FilterGroupState } from "@/types";
import { FilterGroup } from "./FilterGroup";

describe("FilterGroup", () => {
  const defaultOptions = [
    { value: "action", label: "Action", count: 10 },
    { value: "comedy", label: "Comedy", count: 5 },
    { value: "drama", label: "Drama", count: 3 },
  ];

  const createState = (
    values: Record<string, "include" | "exclude"> = {},
    mode: "allOf" | "anyOf" = "anyOf",
  ): FilterGroupState => ({
    mode,
    values: new Map(Object.entries(values)),
  });

  it("stands alone as a named section when given an icon, with its title as the one heading", () => {
    renderWithProviders(
      <FilterGroup
        title="Book Type"
        icon={IconCategory}
        options={[{ value: "manga", label: "Manga" }]}
        state={{ mode: "anyOf", values: new Map() }}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    const region = screen.getByRole("region", { name: "Book Type" });
    expect(
      within(region).getByRole("heading", { name: "Book Type" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Book Type")).toHaveLength(1);
    expect(within(region).getByText("Manga")).toBeInTheDocument();
  });

  it("is not a section of its own without an icon, so it can sit inside one", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={[{ value: "action", label: "Action" }]}
        state={{ mode: "anyOf", values: new Map() }}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("Genres")).toBeInTheDocument();
  });

  it("should render title", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Genres")).toBeInTheDocument();
  });

  it("should render all options as chips", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(screen.getByText("Comedy")).toBeInTheDocument();
    expect(screen.getByText("Drama")).toBeInTheDocument();
  });

  it("should render counts when provided", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("should render mode toggle", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.getByText("All")).toBeInTheDocument();
    expect(screen.getByText("Any")).toBeInTheDocument();
  });

  it("should not render mode toggle when showModeToggle is false", () => {
    renderWithProviders(
      <FilterGroup
        title="Status"
        options={defaultOptions}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
        showModeToggle={false}
      />,
    );

    expect(screen.queryByText("All")).not.toBeInTheDocument();
    expect(screen.queryByText("Any")).not.toBeInTheDocument();
  });

  it("should call onValueChange when chip is clicked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState()}
        onValueChange={onValueChange}
        onModeChange={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Action"));

    expect(onValueChange).toHaveBeenCalledWith("action", "include");
  });

  it("should call onModeChange when mode is toggled", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();

    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState({}, "anyOf")}
        onValueChange={vi.fn()}
        onModeChange={onModeChange}
      />,
    );

    await user.click(screen.getByText("All"));

    expect(onModeChange).toHaveBeenCalledWith("allOf");
  });

  it("should show empty message when no options", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={[]}
        state={createState()}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    expect(screen.getByText("No options available")).toBeInTheDocument();
  });

  it("should reflect state of included values", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState({ action: "include" })}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    const actionBadge = screen.getByText("Action").closest("[data-state]");
    expect(actionBadge).toHaveAttribute("data-state", "include");
  });

  it("should reflect state of excluded values", () => {
    renderWithProviders(
      <FilterGroup
        title="Genres"
        options={defaultOptions}
        state={createState({ comedy: "exclude" })}
        onValueChange={vi.fn()}
        onModeChange={vi.fn()}
      />,
    );

    const comedyBadge = screen.getByText("Comedy").closest("[data-state]");
    expect(comedyBadge).toHaveAttribute("data-state", "exclude");
  });

  describe("variant prop (Phase 9)", () => {
    it("defaults options to the metadata chip variant", () => {
      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={defaultOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
        />,
      );

      const badge = screen.getByText("Action").closest("[data-variant]");
      expect(badge).toHaveAttribute("data-variant", "metadata");
    });

    it("passes a status variant through to every chip", () => {
      const statusOptions = [
        { value: "ongoing", label: "Ongoing" },
        { value: "ended", label: "Ended" },
      ];

      renderWithProviders(
        <FilterGroup
          title="Status"
          options={statusOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          variant="status"
          showModeToggle={false}
        />,
      );

      expect(
        screen.getByText("Ongoing").closest("[data-variant]"),
      ).toHaveAttribute("data-variant", "status");
      expect(
        screen.getByText("Ended").closest("[data-variant]"),
      ).toHaveAttribute("data-variant", "status");
    });
  });

  describe("searchable", () => {
    const longOptions = [
      { value: "action", label: "Action" },
      { value: "adventure", label: "Adventure" },
      { value: "comedy", label: "Comedy" },
      { value: "drama", label: "Drama" },
      { value: "fantasy", label: "Fantasy" },
    ];

    it("does not render search input by default", () => {
      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={longOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
        />,
      );

      expect(
        screen.queryByRole("textbox", { name: /search genres/i }),
      ).not.toBeInTheDocument();
    });

    it("renders search input when searchable is true", () => {
      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={longOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          searchable
        />,
      );

      expect(
        screen.getByRole("textbox", { name: /search genres/i }),
      ).toBeInTheDocument();
    });

    it("does not render search input when options is empty", () => {
      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={[]}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          searchable
        />,
      );

      expect(
        screen.queryByRole("textbox", { name: /search genres/i }),
      ).not.toBeInTheDocument();
    });

    it("filters options by case-insensitive substring match", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={longOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          searchable
        />,
      );

      const input = screen.getByRole("textbox", { name: /search genres/i });
      await user.type(input, "AD");

      expect(screen.getByText("Adventure")).toBeInTheDocument();
      expect(screen.queryByText("Action")).not.toBeInTheDocument();
      expect(screen.queryByText("Comedy")).not.toBeInTheDocument();
    });

    it("shows a no-matches message when the query yields nothing", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={longOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          searchable
        />,
      );

      const input = screen.getByRole("textbox", { name: /search genres/i });
      await user.type(input, "zzz");

      expect(screen.getByText(/no matches for "zzz"/i)).toBeInTheDocument();
    });

    it("clears the search query via the close button", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={longOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          searchable
        />,
      );

      const input = screen.getByRole("textbox", { name: /search genres/i });
      await user.type(input, "comedy");
      expect(screen.queryByText("Action")).not.toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /clear genres search/i }),
      );

      expect(screen.getByText("Action")).toBeInTheDocument();
      expect(screen.getByText("Adventure")).toBeInTheDocument();
    });
  });

  describe("clear button", () => {
    it("should not show clear button when no active filters", () => {
      const onClear = vi.fn();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={defaultOptions}
          state={createState()}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          onClear={onClear}
        />,
      );

      expect(
        screen.queryByRole("button", { name: /clear genres/i }),
      ).not.toBeInTheDocument();
    });

    it("should show clear button when there are active filters", () => {
      const onClear = vi.fn();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={defaultOptions}
          state={createState({ action: "include" })}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          onClear={onClear}
        />,
      );

      expect(
        screen.getByRole("button", { name: /clear genres/i }),
      ).toBeInTheDocument();
    });

    it("should call onClear when clear button is clicked", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();

      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={defaultOptions}
          state={createState({ action: "include", comedy: "exclude" })}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
          onClear={onClear}
        />,
      );

      await user.click(screen.getByRole("button", { name: /clear genres/i }));

      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("should not show clear button when onClear is not provided", () => {
      renderWithProviders(
        <FilterGroup
          title="Genres"
          options={defaultOptions}
          state={createState({ action: "include" })}
          onValueChange={vi.fn()}
          onModeChange={vi.fn()}
        />,
      );

      expect(
        screen.queryByRole("button", { name: /clear genres/i }),
      ).not.toBeInTheDocument();
    });
  });
});
