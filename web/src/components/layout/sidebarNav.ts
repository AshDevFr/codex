import {
  type Icon,
  IconAlertTriangle,
  IconArrowsRightLeft,
  IconBookmark,
  IconBrush,
  IconChartBar,
  IconClipboardList,
  IconCloudDownload,
  IconCopy,
  IconDatabase,
  IconFileExport,
  IconFileTypePdf,
  IconHome,
  IconLayoutGrid,
  IconLink,
  IconList,
  IconPalette,
  IconPlugConnected,
  IconRss,
  IconServer,
  IconShare,
  IconShieldCheck,
  IconSparkles,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";

// The sidebar's destinations as data, so the full sidebar and its
// collapsed icon rail render the same set and cannot drift apart.

export interface NavItem {
  to: string;
  label: string;
  icon: Icon;
  /** Active only on exactly `to`; otherwise on any path under it. */
  exact?: boolean;
  /** Shown only when the named plugin capability is available. */
  requires?: "recommendations" | "releases";
  /** Live counter shown beside the item. */
  badge?: "releases" | "tasks";
}

export interface NavGroup {
  /** Caption above the group; absent when the group needs none. */
  label?: string;
  items: NavItem[];
}

export const PRIMARY_NAV: NavItem[] = [
  { to: "/", label: "Home", icon: IconHome, exact: true },
  {
    to: "/want-to-read",
    label: "Want to Read",
    icon: IconBookmark,
    exact: true,
  },
  { to: "/collections", label: "Collections", icon: IconLayoutGrid },
  { to: "/readlists", label: "Read Lists", icon: IconList },
  { to: "/reading-stats", label: "Reading", icon: IconChartBar, exact: true },
  {
    to: "/recommendations",
    label: "Recommendations",
    icon: IconSparkles,
    exact: true,
    requires: "recommendations",
  },
  {
    to: "/releases",
    label: "Releases",
    icon: IconRss,
    requires: "releases",
    badge: "releases",
  },
];

const ADMIN_SETTINGS: NavGroup[] = [
  {
    label: "System",
    items: [
      { to: "/settings/server", label: "Server", icon: IconServer },
      {
        to: "/settings/tasks",
        label: "Tasks",
        icon: IconClipboardList,
        badge: "tasks",
      },
      { to: "/settings/metrics", label: "Metrics", icon: IconChartBar },
      { to: "/settings/plugins", label: "Plugins", icon: IconPlugConnected },
      {
        to: "/settings/release-tracking",
        label: "Release Tracking",
        icon: IconRss,
      },
    ],
  },
  {
    label: "Access",
    items: [
      { to: "/settings/users", label: "Users", icon: IconUsers },
      { to: "/settings/sharing-tags", label: "Sharing Tags", icon: IconShare },
      {
        to: "/settings/access-groups",
        label: "Access Groups",
        icon: IconShieldCheck,
      },
    ],
  },
  {
    label: "Library Health",
    items: [
      { to: "/settings/duplicates", label: "Duplicates", icon: IconCopy },
      {
        to: "/settings/book-errors",
        label: "Book Errors",
        icon: IconAlertTriangle,
      },
    ],
  },
  {
    label: "Storage",
    items: [
      { to: "/settings/cleanup", label: "Thumbnails", icon: IconBrush },
      { to: "/settings/pdf-cache", label: "Page Cache", icon: IconFileTypePdf },
      {
        to: "/settings/plugin-storage",
        label: "Plugin Storage",
        icon: IconDatabase,
      },
    ],
  },
  {
    label: "Data",
    items: [
      { to: "/settings/exports", label: "Data Exports", icon: IconFileExport },
      {
        to: "/settings/reading-progress",
        label: "Reading Progress",
        icon: IconArrowsRightLeft,
      },
    ],
  },
];

const ACCOUNT_SETTINGS: NavItem[] = [
  {
    to: "/settings/downloads",
    label: "Offline Downloads",
    icon: IconCloudDownload,
  },
  { to: "/settings/integrations", label: "Integrations", icon: IconLink },
  { to: "/settings/appearance", label: "Appearance", icon: IconPalette },
  { to: "/settings/profile", label: "Profile", icon: IconUser },
];

/**
 * Settings pages for the current user. An admin gets the labelled groups
 * with the account pages last; anyone else gets the account pages alone,
 * with no caption since there is nothing to tell them apart from.
 */
export function settingsNavGroups(isAdmin: boolean): NavGroup[] {
  if (!isAdmin) return [{ items: ACCOUNT_SETTINGS }];
  return [...ADMIN_SETTINGS, { label: "Account", items: ACCOUNT_SETTINGS }];
}

export function isNavActive(item: NavItem, path: string): boolean {
  return item.exact ? path === item.to : path.startsWith(item.to);
}
