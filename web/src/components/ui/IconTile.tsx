import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import classes from "./tiles.module.css";

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
  /** The icon to show, usually a Tabler icon at 18px. */
  children: ReactNode;
  /** Edge length in pixels. Defaults to 36. */
  size?: number;
}

/**
 * Rounded square holding an icon, tinted with the accent. Used at the start
 * of a panel header. Decorative: it is hidden from assistive technology
 * because the title beside it carries the meaning.
 */
export function IconTile({
  children,
  size,
  className,
  style,
  ...rest
}: IconTileProps) {
  const sized: CSSProperties | undefined =
    size === undefined
      ? style
      : ({ "--icon-tile-size": `${size}px`, ...style } as CSSProperties);
  return (
    <span
      aria-hidden="true"
      {...rest}
      className={[classes.iconTile, className].filter(Boolean).join(" ")}
      style={sized}
    >
      {children}
    </span>
  );
}
