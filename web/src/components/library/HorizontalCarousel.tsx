import { ActionIcon, Anchor, Box } from "@mantine/core";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SectionPanel } from "@/components/ui";
import classes from "./HorizontalCarousel.module.css";

interface HorizontalCarouselProps {
  title: string;
  subtitle?: string;
  /** Icon for the panel header's accent tile. */
  icon?: ReactNode;
  /** Total number of items in the feed, when the source reports one. */
  count?: number;
  /** When set, renders a "See all" link in the header pointing at this route. */
  seeAllLink?: string;
  children: ReactNode;
}

/**
 * A panel holding one horizontally scrolling row of cards, with scroll
 * buttons in the panel header.
 */

export function HorizontalCarousel({
  title,
  subtitle,
  icon,
  count,
  seeAllLink,
  children,
}: HorizontalCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  const scroll = useCallback((direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Scroll by approximately 4 items worth
    const scrollAmount = container.clientWidth * 0.8;
    const newScrollLeft =
      direction === "left"
        ? container.scrollLeft - scrollAmount
        : container.scrollLeft + scrollAmount;

    container.scrollTo({
      left: newScrollLeft,
      behavior: "smooth",
    });
  }, []);

  return (
    <SectionPanel
      title={title}
      subtitle={subtitle}
      icon={icon}
      count={count}
      actions={
        <>
          {seeAllLink && (
            <Anchor component={Link} to={seeAllLink} size="sm" fw={500}>
              See all
            </Anchor>
          )}
          <Box className={classes.scrollButtons} visibleFrom="xs">
            <ActionIcon
              variant="default"
              className={classes.scrollButton}
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
            >
              <IconChevronLeft size={16} />
            </ActionIcon>
            <ActionIcon
              variant="default"
              className={classes.scrollButton}
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="Scroll right"
            >
              <IconChevronRight size={16} />
            </ActionIcon>
          </Box>
        </>
      }
    >
      <div
        ref={scrollContainerRef}
        className={classes.scrollContainer}
        onScroll={updateScrollButtons}
      >
        <div data-stagger-grid="true" className={classes.itemsContainer}>
          {children}
        </div>
      </div>
    </SectionPanel>
  );
}
