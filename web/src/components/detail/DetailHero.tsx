import { type ReactNode, useId } from "react";
import { SectionPanel, StatTile } from "@/components/ui";
import classes from "./DetailHero.module.css";

export interface DetailHeroStat {
  label: string;
  value: ReactNode;
}

export interface DetailHeroProps {
  /** Page heading; also names the panel. */
  title: string;
  /** The cover image. */
  cover: ReactNode;
  /** Shown under the heading: byline, library, status badges. */
  meta?: ReactNode;
  /**
   * Reading progress, drawn under the cover. Omit when it is not known;
   * an empty bar would read as "nothing read".
   */
  progress?: { percent: number; label: string } | null;
  /** Primary and secondary actions, in one wrapping row. */
  actions?: ReactNode;
  /** Headline figures, shown as tiles. */
  stats?: DetailHeroStat[];
  /** Anything else for the info column, below the figures. */
  children?: ReactNode;
}

/**
 * The top panel of a series or book page: cover with progress, the page
 * heading, actions and headline figures.
 */
export function DetailHero({
  title,
  cover,
  meta,
  progress,
  actions,
  stats = [],
  children,
}: DetailHeroProps) {
  const titleId = useId();
  const percent = progress
    ? Math.min(100, Math.max(0, Math.round(progress.percent)))
    : 0;

  return (
    <SectionPanel padding="lg" aria-labelledby={titleId}>
      <div className={classes.hero}>
        <div className={classes.cover}>
          {cover}
          {progress && (
            <div className={classes.progress}>
              <div className={classes.progressCaption}>
                <span>{progress.label}</span>
                <span className={classes.progressPercent}>{percent}%</span>
              </div>
              <div
                className={classes.track}
                role="progressbar"
                aria-label={progress.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div
                  className={classes.fill}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className={classes.head}>
          <h1 id={titleId} className={classes.title}>
            {title}
          </h1>
          {meta}
        </div>

        <div className={classes.body}>
          {actions}
          {stats.length > 0 && (
            <dl className={classes.tiles}>
              {stats.map((stat) => (
                <StatTile
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                />
              ))}
            </dl>
          )}
          {children}
        </div>
      </div>
    </SectionPanel>
  );
}
