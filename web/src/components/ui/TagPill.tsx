import type { HTMLAttributes, ReactNode } from "react";
import classes from "./tiles.module.css";

export interface TagPillProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  /**
   * `filled` sits on the chip surface (counts, series position);
   * `outline` is a bordered pill (genres, tags, file format).
   */
  variant?: "filled" | "outline";
}

/** Rounded pill for a short piece of metadata. */
export function TagPill({
  children,
  variant = "filled",
  className,
  ...rest
}: TagPillProps) {
  return (
    <span
      {...rest}
      data-variant={variant}
      className={[classes.tagPill, className].filter(Boolean).join(" ")}
    >
      {children}
    </span>
  );
}
