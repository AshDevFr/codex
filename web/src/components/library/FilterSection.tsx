import { Stack } from "@mantine/core";
import type { ComponentType, ReactNode } from "react";
import { useId } from "react";
import classes from "./FilterPanel.module.css";

export type FilterSectionIcon = ComponentType<{ size?: number | string }>;

interface FilterSectionHeadingProps {
  id: string;
  icon: FilterSectionIcon;
  children: ReactNode;
}

/** The icon and uppercase title that open a section of the filter panel. */
export function FilterSectionHeading({
  id,
  icon: Icon,
  children,
}: FilterSectionHeadingProps) {
  return (
    <div className={classes.sectionHeader}>
      <span className={classes.sectionHeaderIcon} aria-hidden>
        <Icon size={14} />
      </span>
      <h3 id={id} className={classes.sectionTitle}>
        {children}
      </h3>
    </div>
  );
}

interface FilterSectionProps {
  title: string;
  icon: FilterSectionIcon;
  children: ReactNode;
}

/**
 * One section of the filter panel: a tile with a single heading, holding
 * the filter groups or switches that belong together.
 */
export function FilterSection({ title, icon, children }: FilterSectionProps) {
  const headingId = useId();
  return (
    <section className={classes.section} aria-labelledby={headingId}>
      <FilterSectionHeading id={headingId} icon={icon}>
        {title}
      </FilterSectionHeading>
      <Stack gap="sm">{children}</Stack>
    </section>
  );
}
