import { AppShell } from "@mantine/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { librariesApi } from "@/api/libraries";
import { useAuthStore } from "@/store/authStore";
import { renderWithProviders, screen, userEvent } from "@/test/utils";
import type { Library, User } from "@/types";
import { Sidebar } from "./Sidebar";

vi.mock("@/api/libraries");
vi.mock("@/api/tasks", () => ({
  subscribeToTaskProgress: vi.fn(() => vi.fn()),
  fetchPendingTaskCounts: vi.fn(() => Promise.resolve({})),
  fetchTasksByStatus: vi.fn(() => Promise.resolve([])),
}));
vi.mock("@/hooks/useTaskProgress", () => ({
  useTaskProgress: vi.fn(() => ({
    activeTasks: [],
    connectionState: "connected",
    pendingCounts: {},
    getTasksByStatus: vi.fn(() => []),
    getTasksByLibrary: vi.fn(() => []),
    getTask: vi.fn(() => undefined),
  })),
}));
vi.mock("@/api/plugins", () => ({
  pluginsApi: {
    getAll: vi.fn(() => Promise.resolve({ plugins: [] })),
    getActions: vi.fn(() => Promise.resolve({ actions: [] })),
  },
  pluginActionsApi: { enqueueLibraryAutoMatchTasks: vi.fn() },
}));

const user = (role: User["role"]): User => ({
  id: "1",
  username: "someone",
  email: "someone@example.com",
  role,
  emailVerified: true,
  permissions: [],
});

const renderRail = (role: User["role"] = "reader", path = "/") => {
  useAuthStore.setState({
    user: user(role),
    token: "token",
    isAuthenticated: true,
  });
  return renderWithProviders(
    <AppShell navbar={{ width: 72, breakpoint: "sm" }}>
      <Sidebar rail />
    </AppShell>,
    { initialEntries: [path] },
  );
};

describe("Sidebar as a collapsed rail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.mocked(librariesApi.getAll).mockResolvedValue([
      { id: "lib-1", name: "Manga" },
      { id: "lib-2", name: "Comics" },
    ] as Library[]);
  });

  it("shows the primary destinations as named icon links, without text labels", () => {
    renderRail();
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("href", "/");
    expect(home).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Collections" }),
    ).not.toHaveAttribute("aria-current");
    expect(screen.queryByText("Home")).not.toBeInTheDocument();
    expect(screen.queryByText("Settings")).not.toBeInTheDocument();
  });

  it("lists every library in a menu opened from the Libraries button", async () => {
    const u = userEvent.setup();
    renderRail();

    expect(screen.queryByText("Manga")).not.toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Libraries" }));

    expect(
      await screen.findByRole("menuitem", { name: "All Libraries" }),
    ).toHaveAttribute("href", expect.stringMatching(/^\/libraries\/all\//));
    expect(
      await screen.findByRole("menuitem", { name: "Manga" }),
    ).toHaveAttribute("href", expect.stringMatching(/^\/libraries\/lib-1\//));
    expect(
      screen.getByRole("menuitem", { name: "Comics" }),
    ).toBeInTheDocument();
  });

  it("offers the account settings to a regular user from the Settings button", async () => {
    const u = userEvent.setup();
    renderRail();

    await u.click(screen.getByRole("button", { name: "Settings" }));

    expect(
      await screen.findByRole("menuitem", { name: "Profile" }),
    ).toHaveAttribute("href", "/settings/profile");
    expect(
      screen.queryByRole("menuitem", { name: "Users" }),
    ).not.toBeInTheDocument();
  });

  it("offers the grouped admin settings to an admin", async () => {
    const u = userEvent.setup();
    renderRail("admin");

    await u.click(screen.getByRole("button", { name: "Settings" }));

    expect(
      await screen.findByRole("menuitem", { name: "Users" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Library Health")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Tasks/ })).toBeInTheDocument();
  });

  it("marks the Settings button as current on a settings page", () => {
    renderRail("reader", "/settings/profile");
    expect(screen.getByRole("button", { name: "Settings" })).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "data-active",
    );
  });

  it("keeps Logout reachable", () => {
    renderRail();
    expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
  });
});
