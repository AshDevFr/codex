import type { HTMLAttributes } from "react";
import classes from "./tiles.module.css";

export interface CountBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** The number to show, or an already formatted string such as "99+". */
  count: number | string;
}

/** Pill showing how many items a panel or navigation entry holds. */
export function CountBadge({ count, className, ...rest }: CountBadgeProps) {
  return (
    <span
      data-testid="count-badge"
      {...rest}
      className={[classes.countBadge, className].filter(Boolean).join(" ")}
    >
      {count}
    </span>
  );
}
