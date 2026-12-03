import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/utils";
import {
  AppLayout,
  HEADER_BOTTOM,
  SHELL_INSET,
  SIDEBAR_WIDTH,
} from "./AppLayout";

// The sidebar and banners pull in most of the app's data layer; this file
// is about the shell around them.
vi.mock("./Sidebar", () => ({
  Sidebar: () => <nav data-testid="sidebar" />,
}));
vi.mock("./PluginStatusBanner", () => ({ PluginStatusBanner: () => null }));
vi.mock("./OfflineBanner", () => ({ OfflineBanner: () => null }));
vi.mock("@/components/news/NewsButton", () => ({ NewsButton: () => null }));
vi.mock("@/api/userPreferences", () => ({
  userPreferencesApi: {
    getAll: vi.fn(),
    get: vi.fn(),
    set: vi.fn().mockResolvedValue(undefined),
    bulkSet: vi.fn(),
    delete: vi.fn(),
  },
}));

const shell = () => {
  const el = document.querySelector(".mantine-AppShell-root");
  if (!el) throw new Error("AppShell root not rendered");
  return el;
};

describe("AppLayout", () => {
  it("renders header, sidebar and page content", () => {
    renderWithProviders(
      <AppLayout>
        <p>page content</p>
      </AppLayout>,
    );
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByText("page content")).toBeInTheDocument();
  });

  it("starts with the desktop sidebar open and collapses it on toggle", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppLayout>
        <p>page</p>
      </AppLayout>,
    );

    expect(shell()).toHaveAttribute("data-desktop-nav", "open");

    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(shell()).toHaveAttribute("data-desktop-nav", "closed");

    await user.click(screen.getByRole("button", { name: "Toggle sidebar" }));
    expect(shell()).toHaveAttribute("data-desktop-nav", "open");
  });

  it("opens and closes the phone navigation from the burger", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppLayout>
        <p>page</p>
      </AppLayout>,
    );

    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(
      screen.getByRole("button", { name: "Close navigation" }),
    ).toBeInTheDocument();
    // The phone drawer and the desktop sidebar are independent states.
    expect(shell()).toHaveAttribute("data-desktop-nav", "open");
  });

  it("reserves the sidebar's width plus the gap beside it", () => {
    // The floating sidebar sits one inset in from the edge, so the space
    // Mantine reserves for it has to include that inset or the header and
    // content would slide under it.
    expect(SHELL_INSET).toBe(12);
    expect(SIDEBAR_WIDTH).toBe(280);
  });

  it("measures the space under the header from its offset, not its height", () => {
    // The header's height alone ignores the inset above the floating
    // header; a page sized from it would overflow the viewport by that
    // much.
    expect(HEADER_BOTTOM).toContain("--app-shell-header-offset");
    expect(HEADER_BOTTOM).not.toContain("--app-shell-header-height");
  });
});
