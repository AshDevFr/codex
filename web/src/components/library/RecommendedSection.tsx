import { Box, Card, Skeleton, Stack, Text } from "@mantine/core";
import {
  IconBook,
  IconClock,
  IconPlayerTrackNext,
  IconPlus,
  IconRefresh,
  IconStack2,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useCallback } from "react";

import { booksApi } from "@/api/books";
import { seriesApi } from "@/api/series";
import {
  DEFAULT_HOME_LAYOUT,
  HOME_SECTION_TITLES,
  type HomeLayoutEntry,
  type HomeSectionId,
  toRows,
} from "@/components/home/homeLayout";
import { HorizontalCarousel } from "@/components/library/HorizontalCarousel";
import { MediaCard } from "@/components/library/MediaCard";
import { CoverGridSkeleton } from "@/components/skeletons";
import { useShowSkeleton } from "@/lib/motion/useShowSkeleton";
import {
  selectCanSelectType,
  selectIsSelectionMode,
  useBulkSelectionStore,
} from "@/store/bulkSelectionStore";

import type { Book, Series } from "@/types";
import classes from "./RecommendedSection.module.css";

const MAX_ITEMS_PER_SECTION = 20;

interface SectionContent {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  count?: number;
  seeAllLink?: string;
  cards: ReactNode[];
}

interface RecommendedSectionProps {
  libraryId: string;
  /**
   * Which sections to show, in what order and at what width. Sections with
   * nothing to show are skipped, and hidden ones are not fetched. Defaults
   * to `DEFAULT_HOME_LAYOUT`.
   */
  layout?: readonly HomeLayoutEntry[];
}

export function RecommendedSection({
  libraryId,
  layout = DEFAULT_HOME_LAYOUT,
}: RecommendedSectionProps) {
  // Bulk selection state - use stable selectors to minimize re-renders
  const isSelectionMode = useBulkSelectionStore(selectIsSelectionMode);
  const canSelectBooks = useBulkSelectionStore(selectCanSelectType("book"));
  const canSelectSeries = useBulkSelectionStore(selectCanSelectType("series"));
  const toggleSelection = useBulkSelectionStore(
    (state) => state.toggleSelection,
  );
  // Get the Set directly for O(1) lookups - only re-renders when the Set changes
  const selectedIds = useBulkSelectionStore((state) => state.selectedIds);

  // Handle selection for books
  const handleBookSelect = useCallback(
    (id: string, _shiftKey: boolean) => {
      // TODO: Implement shift+click range selection
      toggleSelection(id, "book");
    },
    [toggleSelection],
  );

  // Handle selection for series
  const handleSeriesSelect = useCallback(
    (id: string, _shiftKey: boolean) => {
      // TODO: Implement shift+click range selection
      toggleSelection(id, "series");
    },
    [toggleSelection],
  );

  // Reading-progress-driven sections (Keep Reading / On Deck / Recently Read)
  // refetch on window focus. Unlike scan-driven sections, reading progress is
  // not broadcast over SSE, so a session on another device (e.g. the phone)
  // leaves this stale; refocusing the tab is the only signal we get that it may
  // have changed. The global default keeps refetch-on-focus off to avoid
  // multi-tab refetch storms on the heavier scan-driven lists.
  const refetchProgressOnFocus = true;

  // A feed is fetched only if its section will be shown.
  const visible = new Set(
    layout.filter((entry) => !entry.hidden).map((entry) => entry.id),
  );

  // Fetch books with reading progress (Keep Reading)
  const { data: inProgressBooks, isLoading: loadingInProgress } = useQuery({
    queryKey: ["books", "in-progress", libraryId],
    queryFn: () => booksApi.getInProgress(libraryId),
    enabled: visible.has("keep-reading"),
    refetchOnWindowFocus: refetchProgressOnFocus,
  });

  // Fetch recently added books
  const { data: recentlyAddedBooks, isLoading: loadingRecentBooks } = useQuery({
    queryKey: ["books", "recently-added", libraryId],
    queryFn: () => booksApi.getRecentlyAdded(libraryId, MAX_ITEMS_PER_SECTION),
    enabled: visible.has("recently-added-books"),
  });

  // Fetch on-deck books (next unread book in series where user has completed books)
  const { data: onDeckResponse, isLoading: loadingOnDeck } = useQuery({
    queryKey: ["books", "on-deck", libraryId],
    queryFn: () => booksApi.getOnDeck(libraryId),
    enabled: visible.has("on-deck"),
    refetchOnWindowFocus: refetchProgressOnFocus,
  });

  // Fetch recently added series
  const { data: recentlyAddedSeries, isLoading: loadingRecentSeries } =
    useQuery({
      queryKey: ["series", "recently-added", libraryId],
      queryFn: () =>
        seriesApi.getRecentlyAdded(libraryId, { limit: MAX_ITEMS_PER_SECTION }),
      enabled: visible.has("recently-added-series"),
    });

  // Fetch recently updated series
  const { data: recentlyUpdatedSeries, isLoading: loadingUpdatedSeries } =
    useQuery({
      queryKey: ["series", "recently-updated", libraryId],
      queryFn: () =>
        seriesApi.getRecentlyUpdated(libraryId, {
          limit: MAX_ITEMS_PER_SECTION,
        }),
      enabled: visible.has("recently-updated-series"),
    });

  // Fetch recently read books
  const { data: recentlyReadBooks, isLoading: loadingRecentlyRead } = useQuery({
    queryKey: ["books", "recently-read", libraryId],
    queryFn: () => booksApi.getRecentlyRead(libraryId, MAX_ITEMS_PER_SECTION),
    enabled: visible.has("recently-read"),
    refetchOnWindowFocus: refetchProgressOnFocus,
  });

  const onDeckBooks = (onDeckResponse?.data ?? []).slice(
    0,
    MAX_ITEMS_PER_SECTION,
  );
  const limitedInProgressBooks = (inProgressBooks?.data ?? []).slice(
    0,
    MAX_ITEMS_PER_SECTION,
  );

  // Link to the full paginated tab only when there's more than the carousel shows.
  const keepReadingSeeAllLink =
    (inProgressBooks?.total ?? 0) > MAX_ITEMS_PER_SECTION
      ? `/libraries/${libraryId}/keep-reading`
      : undefined;
  const onDeckSeeAllLink =
    (onDeckResponse?.total ?? 0) > MAX_ITEMS_PER_SECTION
      ? `/libraries/${libraryId}/on-deck`
      : undefined;

  const isLoading =
    loadingInProgress ||
    loadingRecentBooks ||
    loadingOnDeck ||
    loadingRecentSeries ||
    loadingUpdatedSeries ||
    loadingRecentlyRead;

  // Gate the first-load skeleton on 150ms so fast loads stay flash-free,
  // and only show it while there is no content yet — once any carousel
  // has data we let the real carousels render piecewise.
  const showSkeleton = useShowSkeleton(isLoading);

  const limitedRecentlyAddedBooks = (recentlyAddedBooks?.data ?? []).slice(
    0,
    MAX_ITEMS_PER_SECTION,
  );

  const hasContent =
    limitedInProgressBooks.length > 0 ||
    limitedRecentlyAddedBooks.length > 0 ||
    onDeckBooks.length > 0 ||
    (recentlyAddedSeries?.length ?? 0) > 0 ||
    (recentlyUpdatedSeries?.length ?? 0) > 0 ||
    (recentlyReadBooks?.length ?? 0) > 0;

  // First-load shape-matched placeholder: header + a single cover grid.
  // Hidden once any section has content so we never double-render with the
  // real carousels below.
  if (isLoading && !hasContent && showSkeleton) {
    return (
      <Stack gap="xl" data-testid="recommended-section-skeleton">
        <Stack gap="sm">
          <Skeleton height={22} width={180} radius="sm" />
          <Box>
            <CoverGridSkeleton count={6} exactCount />
          </Box>
        </Stack>
      </Stack>
    );
  }

  const bookCards = (books: Book[]) =>
    books.map((book) => (
      <MediaCard
        key={book.id}
        type="book"
        data={book}
        onSelect={handleBookSelect}
        isSelected={selectedIds.has(book.id)}
        isSelectionMode={isSelectionMode}
        canBeSelected={canSelectBooks}
      />
    ));
  const seriesCards = (list: Series[]) =>
    list.map((series) => (
      <MediaCard
        key={series.id}
        type="series"
        data={series}
        onSelect={handleSeriesSelect}
        isSelected={selectedIds.has(series.id)}
        isSelectionMode={isSelectionMode}
        canBeSelected={canSelectSeries}
      />
    ));

  // What each section shows. Which of them appear, in what order and at
  // what width is decided by `layout`, not by this table.
  //
  // `count` is set only where the feed reports a real total. The other
  // feeds return a capped list, and showing the cap as a count would be a
  // made-up number.
  const sections: Record<HomeSectionId, SectionContent> = {
    "keep-reading": {
      title: HOME_SECTION_TITLES["keep-reading"],
      icon: <IconBook size={18} stroke={1.8} />,
      count: inProgressBooks?.total,
      seeAllLink: keepReadingSeeAllLink,
      cards: bookCards(limitedInProgressBooks),
    },
    "on-deck": {
      title: HOME_SECTION_TITLES["on-deck"],
      subtitle: "Next book in series you've been reading",
      icon: <IconPlayerTrackNext size={18} stroke={1.8} />,
      count: onDeckResponse?.total,
      seeAllLink: onDeckSeeAllLink,
      cards: bookCards(onDeckBooks),
    },
    "recently-added-series": {
      title: HOME_SECTION_TITLES["recently-added-series"],
      icon: <IconStack2 size={18} stroke={1.8} />,
      cards: seriesCards(recentlyAddedSeries ?? []),
    },
    "recently-added-books": {
      title: HOME_SECTION_TITLES["recently-added-books"],
      icon: <IconPlus size={18} stroke={1.8} />,
      cards: bookCards(limitedRecentlyAddedBooks),
    },
    "recently-updated-series": {
      title: HOME_SECTION_TITLES["recently-updated-series"],
      subtitle: "Series with new or updated content",
      icon: <IconRefresh size={18} stroke={1.8} />,
      cards: seriesCards(recentlyUpdatedSeries ?? []),
    },
    "recently-read": {
      title: HOME_SECTION_TITLES["recently-read"],
      subtitle: "Books you've read recently",
      icon: <IconClock size={18} stroke={1.8} />,
      cards: bookCards(recentlyReadBooks ?? []),
    },
  };

  // Pair up only the sections that will render, so a half-width section
  // whose neighbour is empty takes the row instead of sitting beside a gap.
  const rows = toRows(
    layout.filter(
      (entry) => !entry.hidden && sections[entry.id].cards.length > 0,
    ),
  );

  return (
    <div className={classes.rows}>
      {rows.map((row) => (
        <div
          key={row.map((entry) => entry.id).join("+")}
          className={classes.row}
          data-testid="home-row"
          data-columns={row.length}
        >
          {row.map(({ id }) => {
            const section = sections[id];
            return (
              <HorizontalCarousel
                key={id}
                title={section.title}
                subtitle={section.subtitle}
                icon={section.icon}
                count={section.count}
                seeAllLink={section.seeAllLink}
              >
                {section.cards}
              </HorizontalCarousel>
            );
          })}
        </div>
      ))}

      {/* Empty state */}
      {!isLoading && !hasContent && (
        <Card p="xl" withBorder>
          <Stack align="center" gap="sm">
            <Text size="lg" fw={600}>
              No content available
            </Text>
            <Text size="sm" c="dimmed">
              Start scanning your library to see recommendations
            </Text>
          </Stack>
        </Card>
      )}
    </div>
  );
}
