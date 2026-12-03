import type { HTMLAttributes, ReactNode } from "react";
import { MetadataLabel } from "@/components/common/MetadataLabel";
import classes from "./tiles.module.css";

export interface StatTileProps extends HTMLAttributes<HTMLDivElement> {
  /** Short name of the figure, shown in the uppercase label style. */
  label: ReactNode;
  /** The figure itself. */
  value: ReactNode;
}

/**
 * One labelled figure (pages, size, year, ...) on a tile surface. Renders a
 * `dt`/`dd` pair, so place a group of tiles inside a `dl`:
 *
 * ```tsx
 * <dl>
 *   <StatTile label="Pages" value="212" />
 *   <StatTile label="Size" value="84 MB" />
 * </dl>
 * ```
 */
export function StatTile({ label, value, className, ...rest }: StatTileProps) {
  return (
    <div
      {...rest}
      className={[classes.statTile, className].filter(Boolean).join(" ")}
    >
      <dt>
        <MetadataLabel span w="auto">
          {label}
        </MetadataLabel>
      </dt>
      <dd className={classes.statValue}>{value}</dd>
    </div>
  );
}
