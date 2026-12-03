import { type HTMLAttributes, type ReactNode, useId } from "react";
import { CountBadge } from "./CountBadge";
import { IconTile } from "./IconTile";
import classes from "./SectionPanel.module.css";

type HeadingOrder = 1 | 2 | 3 | 4 | 5 | 6;

export interface PanelHeaderProps {
  title: ReactNode;
  /** Id for the heading, so a container can point `aria-labelledby` at it. */
  titleId?: string;
  /** Heading level. Defaults to 2. */
  order?: HeadingOrder;
  /** Icon shown in an accent tile before the title. */
  icon?: ReactNode;
  /** Item count shown beside the title. Omit to show no badge; 0 is shown. */
  count?: number | string;
  subtitle?: ReactNode;
  /** Controls placed at the far edge (links, scroll buttons, switches). */
  actions?: ReactNode;
}

/**
 * Header row of a panel: icon tile, title with optional count and subtitle,
 * and actions. Wraps onto further lines when the panel is narrow.
 */
export function PanelHeader({
  title,
  titleId,
  order = 2,
  icon,
  count,
  subtitle,
  actions,
}: PanelHeaderProps) {
  const Heading = `h${order}` as const;
  return (
    <div className={classes.header}>
      {icon !== undefined && <IconTile>{icon}</IconTile>}
      <div className={classes.titles}>
        <div className={classes.titleRow}>
          <Heading id={titleId} className={classes.title}>
            {title}
          </Heading>
          {/* Outside the heading so the panel's accessible name is the
              title alone. */}
          {count !== undefined && <CountBadge count={count} />}
        </div>
        {subtitle !== undefined && (
          <div className={classes.subtitle}>{subtitle}</div>
        )}
      </div>
      {actions !== undefined && (
        <div className={classes.actions}>{actions}</div>
      )}
    </div>
  );
}

export interface SectionPanelProps
  extends Omit<HTMLAttributes<HTMLElement>, "title">,
    Partial<Omit<PanelHeaderProps, "titleId">> {
  /**
   * Inner padding. `md` suits a titled section, `lg` a hero block, `sm` a
   * slim bar of controls, `none` content that runs edge to edge (a table,
   * say). Defaults to `md`.
   */
  padding?: "none" | "sm" | "md" | "lg";
  children?: ReactNode;
}

/**
 * The panel every block of content sits in: one surface, edge and radius
 * for the whole app, with a consistent header.
 *
 * ```tsx
 * <SectionPanel icon={<IconBook size={18} />} title="Keep Reading" count={7}>
 *   <Carousel />
 * </SectionPanel>
 * ```
 *
 * The panel is a `section` named by its heading. Without a `title` no
 * header is rendered; pass `aria-label` so the region still has a name.
 */
export function SectionPanel({
  title,
  order,
  icon,
  count,
  subtitle,
  actions,
  padding = "md",
  className,
  children,
  ...rest
}: SectionPanelProps) {
  const titleId = useId();
  const hasHeader = title !== undefined;
  return (
    <section
      aria-labelledby={hasHeader ? titleId : undefined}
      {...rest}
      data-padding={padding}
      className={[classes.panel, className].filter(Boolean).join(" ")}
    >
      {hasHeader && (
        <PanelHeader
          title={title}
          titleId={titleId}
          order={order}
          icon={icon}
          count={count}
          subtitle={subtitle}
          actions={actions}
        />
      )}
      {children}
    </section>
  );
}
