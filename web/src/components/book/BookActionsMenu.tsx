import { Menu, type MenuProps } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconAnalyze,
  IconBookmark,
  IconBookmarkFilled,
  IconBookOff,
  IconCheck,
} from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type MouseEvent, type ReactNode, useState } from "react";
import { booksApi } from "@/api/books";
import { ReadListFormModal } from "@/components/readlists/ReadListFormModal";
import { ReadListMembershipSub } from "@/components/readlists/ReadListMembershipSub";
import { usePermissions } from "@/hooks/usePermissions";
import { useAddBooksToReadList } from "@/hooks/useReadLists";
import {
  useAddToWantToRead,
  useRemoveFromWantToRead,
} from "@/hooks/useWantToRead";
import type { Book } from "@/types";
import { PERMISSIONS } from "@/types/permissions";

export interface BookActionsMenuProps
  extends Pick<
    MenuProps,
    "position" | "opened" | "onChange" | "withinPortal" | "shadow"
  > {
  book: Book;
  /** The button that opens the menu. */
  children: ReactNode;
}

// The menu usually sits inside something clickable (a card, a table row).
// The dropdown is portalled, but React events still bubble to that parent.
const contained = (run: () => void) => (e: MouseEvent) => {
  e.stopPropagation();
  run();
};

/**
 * The actions available on one book wherever it is listed: reading state,
 * analysis, the want-to-read queue and read list membership. Items are
 * shown according to the book's read state and the user's permissions.
 */
export function BookActionsMenu({
  book,
  children,
  shadow = "md",
  ...menuProps
}: BookActionsMenuProps) {
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canWriteBooks = hasPermission(PERMISSIONS.BOOKS_WRITE);
  const canManageReadLists = hasPermission(PERMISSIONS.READLISTS_WRITE);

  // Rendered outside the dropdown: choosing "New…" closes the menu, which
  // would unmount a modal living inside it before it could open.
  const [createReadListOpen, setCreateReadListOpen] = useState(false);
  const addBooksToReadList = useAddBooksToReadList();

  // The want-to-read queue is per user, so it needs no permission.
  const addToWantToRead = useAddToWantToRead();
  const removeFromWantToRead = useRemoveFromWantToRead();

  const refetchReadingState = () =>
    queryClient.refetchQueries({
      predicate: (query) => {
        const key = query.queryKey[0] as string;
        return key === "books" || key === "series" || key === "series-books";
      },
    });

  const analyze = useMutation({
    mutationFn: () => booksApi.analyze(book.id),
    onSuccess: () => {
      notifications.show({
        title: "Analysis started",
        message: "Book analysis has been queued",
        color: "blue",
      });
      // Only a task was queued; the real refresh arrives when it finishes.
      // Nudge this book's detail and leave the lists alone.
      queryClient.invalidateQueries({
        queryKey: ["books", book.id, "detail"],
      });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Analysis failed",
        message: error.message || "Failed to start book analysis",
        color: "red",
      });
    },
  });

  const markAsRead = useMutation({
    mutationFn: () => booksApi.markAsRead(book.id),
    onSuccess: () => {
      notifications.show({
        title: "Marked as read",
        message: "Book marked as read",
        color: "green",
      });
      refetchReadingState();
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Failed to mark as read",
        message: error.message || "Failed to mark book as read",
        color: "red",
      });
    },
  });

  const markAsUnread = useMutation({
    mutationFn: () => booksApi.markAsUnread(book.id),
    onSuccess: () => {
      notifications.show({
        title: "Marked as unread",
        message: "Book marked as unread",
        color: "blue",
      });
      refetchReadingState();
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Failed to mark as unread",
        message: error.message || "Failed to mark book as unread",
        color: "red",
      });
    },
  });

  const wanted = Boolean(book.wantToRead);

  return (
    <>
      <Menu shadow={shadow} {...menuProps}>
        <Menu.Target>{children}</Menu.Target>
        <Menu.Dropdown>
          {!book.readProgress?.completed && (
            <Menu.Item
              leftSection={<IconCheck size={14} />}
              onClick={contained(() => markAsRead.mutate())}
              disabled={markAsRead.isPending}
            >
              {markAsRead.isPending ? "Marking..." : "Mark as Read"}
            </Menu.Item>
          )}
          {book.readProgress && (
            <Menu.Item
              leftSection={<IconBookOff size={14} />}
              onClick={contained(() => markAsUnread.mutate())}
              disabled={markAsUnread.isPending}
            >
              {markAsUnread.isPending ? "Marking..." : "Mark as Unread"}
            </Menu.Item>
          )}
          {canWriteBooks && (
            <>
              <Menu.Divider />
              <Menu.Item
                leftSection={<IconAnalyze size={14} />}
                onClick={contained(() => analyze.mutate())}
                disabled={analyze.isPending}
              >
                {analyze.isPending ? "Analyzing..." : "Force Analyze"}
              </Menu.Item>
            </>
          )}
          <Menu.Divider />
          <Menu.Item
            leftSection={
              wanted ? (
                <IconBookmarkFilled size={14} />
              ) : (
                <IconBookmark size={14} />
              )
            }
            onClick={contained(() => {
              const target = { itemType: "book" as const, id: book.id };
              if (wanted) {
                removeFromWantToRead.mutate(target);
              } else {
                addToWantToRead.mutate(target);
              }
            })}
            disabled={
              addToWantToRead.isPending || removeFromWantToRead.isPending
            }
          >
            {wanted ? "Remove from Want to Read" : "Add to Want to Read"}
          </Menu.Item>
          {canManageReadLists && (
            <>
              <Menu.Divider />
              <ReadListMembershipSub
                bookId={book.id}
                onRequestCreate={() => setCreateReadListOpen(true)}
              />
            </>
          )}
        </Menu.Dropdown>
      </Menu>
      <ReadListFormModal
        opened={createReadListOpen}
        onClose={() => setCreateReadListOpen(false)}
        onCreated={(r) =>
          addBooksToReadList.mutate({ readListId: r.id, bookIds: [book.id] })
        }
      />
    </>
  );
}
