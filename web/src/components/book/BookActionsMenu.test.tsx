import { beforeEach, describe, expect, it, vi } from "vitest";
import { booksApi } from "@/api/books";
import { useAuthStore } from "@/store/authStore";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/utils";
import type { Book, User } from "@/types";
import { BookActionsMenu } from "./BookActionsMenu";

vi.mock("@/api/books", () => ({
  booksApi: {
    markAsRead: vi.fn(() => Promise.resolve({})),
    markAsUnread: vi.fn(() => Promise.resolve({})),
    analyze: vi.fn(() => Promise.resolve({})),
  },
}));

const addToWantToRead = vi.fn();
const removeFromWantToRead = vi.fn();
vi.mock("@/hooks/useWantToRead", () => ({
  useAddToWantToRead: () => ({ mutate: addToWantToRead, isPending: false }),
  useRemoveFromWantToRead: () => ({
    mutate: removeFromWantToRead,
    isPending: false,
  }),
}));

const book = (overrides: Partial<Book> = {}): Book =>
  ({
    id: "b1",
    libraryId: "lib-1",
    seriesId: "s1",
    title: "Volume One",
    pageCount: 32,
    fileFormat: "cbz",
    deleted: false,
    ...overrides,
  }) as Book;

const signIn = (role: User["role"]) =>
  useAuthStore.setState({
    user: {
      id: "1",
      username: "someone",
      email: "someone@example.com",
      role,
      emailVerified: true,
      permissions: [],
    },
    token: "token",
    isAuthenticated: true,
  });

const open = async (b: Book) => {
  const user = userEvent.setup();
  renderWithProviders(
    <BookActionsMenu book={b}>
      <button type="button">open</button>
    </BookActionsMenu>,
  );
  await user.click(screen.getByRole("button", { name: "open" }));
  await screen.findByRole("menu");
  return user;
};

describe("BookActionsMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signIn("reader");
  });

  it("offers only Mark as Read for a book never opened", async () => {
    await open(book());
    expect(
      screen.getByRole("menuitem", { name: "Mark as Read" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Mark as Unread" }),
    ).not.toBeInTheDocument();
  });

  it("offers both for a book in progress", async () => {
    await open(
      book({
        readProgress: { currentPage: 4, completed: false },
      } as Partial<Book>),
    );
    expect(
      screen.getByRole("menuitem", { name: "Mark as Read" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Mark as Unread" }),
    ).toBeInTheDocument();
  });

  it("offers only Mark as Unread for a finished book", async () => {
    await open(
      book({
        readProgress: { currentPage: 32, completed: true },
      } as Partial<Book>),
    );
    expect(
      screen.queryByRole("menuitem", { name: "Mark as Read" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Mark as Unread" }),
    ).toBeInTheDocument();
  });

  it("keeps Force Analyze from someone who cannot edit books", async () => {
    await open(book());
    expect(
      screen.queryByRole("menuitem", { name: "Force Analyze" }),
    ).not.toBeInTheDocument();
  });

  it("offers Force Analyze to an admin and queues the analysis", async () => {
    signIn("admin");
    const user = await open(book());
    await user.click(screen.getByRole("menuitem", { name: "Force Analyze" }));
    await waitFor(() => expect(booksApi.analyze).toHaveBeenCalledWith("b1"));
  });

  it("marks the book read", async () => {
    const user = await open(book());
    await user.click(screen.getByRole("menuitem", { name: "Mark as Read" }));
    await waitFor(() => expect(booksApi.markAsRead).toHaveBeenCalledWith("b1"));
  });

  it("marks the book unread", async () => {
    const user = await open(
      book({
        readProgress: { currentPage: 32, completed: true },
      } as Partial<Book>),
    );
    await user.click(screen.getByRole("menuitem", { name: "Mark as Unread" }));
    await waitFor(() =>
      expect(booksApi.markAsUnread).toHaveBeenCalledWith("b1"),
    );
  });

  it("adds to and removes from Want to Read according to the book's state", async () => {
    const user = await open(book());
    await user.click(
      screen.getByRole("menuitem", { name: "Add to Want to Read" }),
    );
    expect(addToWantToRead).toHaveBeenCalledWith({
      itemType: "book",
      id: "b1",
    });
  });

  it("offers removal when the book is already wanted", async () => {
    const user = await open(book({ wantToRead: true } as Partial<Book>));
    await user.click(
      screen.getByRole("menuitem", { name: "Remove from Want to Read" }),
    );
    expect(removeFromWantToRead).toHaveBeenCalledWith({
      itemType: "book",
      id: "b1",
    });
  });
});
