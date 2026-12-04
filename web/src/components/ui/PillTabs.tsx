import { Tabs, type TabsListProps, type TabsProps } from "@mantine/core";
import classes from "./PillTabs.module.css";
import { SectionPanel } from "./SectionPanel";

/**
 * Tabs that switch between views of a page, drawn as pills in a slim bar.
 * Use it where the tabs are the page's own navigation; tabs inside a dialog
 * keep Mantine's compact underlined style.
 *
 * ```tsx
 * <PillTabs defaultValue="account">
 *   <PillTabs.List aria-label="Profile sections">
 *     <PillTabs.Tab value="account">Account</PillTabs.Tab>
 *   </PillTabs.List>
 *   <PillTabs.Panel value="account">...</PillTabs.Panel>
 * </PillTabs>
 * ```
 */
export function PillTabs({ classNames, className, ...props }: TabsProps) {
  return (
    <Tabs
      {...props}
      variant="pills"
      className={[classes.tabs, className].filter(Boolean).join(" ")}
      classNames={{ tab: classes.tab, list: classes.list, ...classNames }}
    />
  );
}

export interface PillTabsListProps extends TabsListProps {
  /** Names the bar, which has no heading of its own. */
  "aria-label": string;
}

/** The tab list inside its bar. */
function PillTabsList({
  "aria-label": label,
  children,
  ...props
}: PillTabsListProps) {
  return (
    <SectionPanel padding="sm" aria-label={label}>
      <Tabs.List {...props}>{children}</Tabs.List>
    </SectionPanel>
  );
}

PillTabs.List = PillTabsList;
/** The bare tab list, for a bar that holds other controls beside the tabs. */
PillTabs.BareList = Tabs.List;
PillTabs.Tab = Tabs.Tab;
PillTabs.Panel = Tabs.Panel;
