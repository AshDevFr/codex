import { AppShell } from "@mantine/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useUserPreferencesStore } from "@/store/userPreferencesStore";
import { act, renderWithProviders, screen, userEvent } from "@/test/utils";
import { Header } from "./Header";

vi.mock("@/api/userPreferences", () => ({
  userPreferencesApi: {
    getAll: vi.fn(),
    get: vi.fn(),
    set: vi.fn().mockResolvedValue(undefined),
    bulkSet: vi.fn(),
    delete: vi.fn(),
  },
}));

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  useUserPreferencesStore.setState({
    preferences: { "ui.theme": "dark" },
    isLoaded: true,
    loadError: null,
  });
});

afterEach(() => {
  vi.useRealTimers();
  useUserPreferencesStore.setState({
    preferences: {},
    isLoaded: false,
    loadError: null,
  });
});

function renderHeader() {
  return renderWithProviders(
    <AppShell>
      <Header
        mobileOpened={false}
        toggleMobile={() => {}}
        toggleDesktop={() => {}}
      />
    </AppShell>,
  );
}

describe("Header theme toggle", () => {
  it("marks the icon as spinning on toggle and clears it after the animation", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    renderHeader();

    const toggle = screen.getByRole("button", { name: "Toggle color scheme" });
    const iconBefore = toggle.querySelector(".theme-toggle-icon");
    expect(iconBefore).not.toBeNull();
    expect(iconBefore?.className).not.toContain("theme-toggle-icon--spinning");

    await user.click(toggle);

    const iconDuring = toggle.querySelector(".theme-toggle-icon");
    // The spinning class is what the keyframe in index.css latches on to.
    // If this drops, the click stops feeling animated.
    expect(iconDuring?.className).toContain("theme-toggle-icon--spinning");

    // The component clears the spin marker shortly after the keyframe ends,
    // so the next click can re-trigger the animation.
    act(() => {
      vi.advanceTimersByTime(500);
    });

    const iconAfter = toggle.querySelector(".theme-toggle-icon");
    expect(iconAfter?.className).not.toContain("theme-toggle-icon--spinning");
  });
});

describe("Header controls", () => {
  it("exposes every control by its accessible name", () => {
    renderHeader();

    for (const name of [
      "Open navigation",
      "Toggle sidebar",
      "Advanced search",
      "Open search",
      "Toggle color scheme",
    ]) {
      expect(screen.getByRole("button", { name })).toBeInTheDocument();
    }
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
  });

  it("has no account control", () => {
    // Profile and Logout live in the sidebar.
    renderHeader();
    expect(
      screen.queryByRole("button", { name: /account|profile/i }),
    ).not.toBeInTheDocument();
  });

  it("calls the matching toggle for the sidebar and the phone navigation", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const toggleMobile = vi.fn();
    const toggleDesktop = vi.fn();
    renderWithProviders(
      <AppShell>
        <Header
          mobileOpened={false}
          toggleMobile={toggleMobile}
          toggleDesktop={toggleDesktop}
        />
      </AppShell>,
    );

    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(toggleDesktop).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(toggleMobile).toHaveBeenCalledTimes(1);
  });

  it("groups the round action buttons for shared styling", () => {
    renderHeader();
    const actions = screen.getByTestId("header-actions");
    expect(actions).toContainElement(
      screen.getByRole("button", { name: "Toggle color scheme" }),
    );
    expect(actions).toContainElement(
      screen.getByRole("button", { name: "Advanced search" }),
    );
    expect(actions).not.toContainElement(
      screen.getByRole("button", { name: "Toggle sidebar" }),
    );
  });
});
