import { Menu, Tooltip, UnstyledButton } from "@mantine/core";
import {
  IconBook,
  IconBooks,
  IconLogout,
  IconSettings,
} from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { ReleasesNavBadge } from "@/components/layout/ReleasesNavBadge";
import { TaskNotificationBadge } from "@/components/TaskNotificationBadge";
import type { Library } from "@/types";
import classes from "./SidebarRail.module.css";
import { isNavActive, type NavGroup, type NavItem } from "./sidebarNav";

interface SidebarRailProps {
  appName: string;
  currentPath: string;
  /** Primary destinations, already filtered to those available. */
  primary: NavItem[];
  libraries: Library[];
  /** Path a library entry leads to; `"all"` for the cross-library view. */
  libraryPath: (libraryId: string) => string;
  settings: NavGroup[];
  onLogout: () => void;
}

/**
 * The desktop sidebar collapsed to icons. Every destination of the full
 * sidebar stays reachable: top-level pages are icon links, and Libraries
 * and Settings open their children in a menu beside the rail. Managing
 * libraries (add, scan, edit, delete) is left to the full sidebar.
 */
export function SidebarRail({
  appName,
  currentPath,
  primary,
  libraries,
  libraryPath,
  settings,
  onLogout,
}: SidebarRailProps) {
  const inLibraries = currentPath.startsWith("/libraries/");
  const inSettings = currentPath.startsWith("/settings");

  return (
    <div className={classes.rail} data-testid="sidebar-rail">
      <span className={classes.mark} title={appName}>
        <IconBook size={20} stroke={2} aria-hidden="true" />
      </span>

      <div className={classes.items}>
        {primary.map((item) => {
          const active = isNavActive(item, currentPath);
          return (
            <Tooltip
              key={item.to}
              label={item.label}
              position="right"
              openDelay={300}
            >
              <UnstyledButton
                component={Link}
                to={item.to}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                data-active={active || undefined}
                className={classes.item}
              >
                <item.icon size={20} stroke={2} aria-hidden="true" />
                {item.badge === "releases" && (
                  <span className={classes.badge}>
                    <ReleasesNavBadge />
                  </span>
                )}
              </UnstyledButton>
            </Tooltip>
          );
        })}

        <div className={classes.divider} />

        <Menu
          // The item list is a scroll container on short windows; an open
          // menu stays put if its button scrolls out of it.
          hideDetached={false}
          position="right-start"
          offset={22}
          shadow="md"
          width={220}
          classNames={{ dropdown: classes.dropdown, item: classes.menuItem }}
        >
          <Menu.Target>
            <UnstyledButton
              aria-label="Libraries"
              title="Libraries"
              data-active={inLibraries || undefined}
              className={classes.item}
            >
              <IconBooks size={20} stroke={2} aria-hidden="true" />
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Libraries</Menu.Label>
            <Menu.Item
              component={Link}
              to={libraryPath("all")}
              data-active={
                currentPath.startsWith("/libraries/all") || undefined
              }
            >
              All Libraries
            </Menu.Item>
            {libraries.map((library) => (
              <Menu.Item
                key={library.id}
                component={Link}
                to={libraryPath(library.id)}
                tt="capitalize"
                data-active={
                  currentPath.startsWith(`/libraries/${library.id}/`) ||
                  undefined
                }
              >
                {library.name}
              </Menu.Item>
            ))}
            {libraries.length === 0 && (
              <Menu.Item disabled>No libraries</Menu.Item>
            )}
          </Menu.Dropdown>
        </Menu>

        <Menu
          hideDetached={false}
          position="right-start"
          offset={22}
          shadow="md"
          width={220}
          classNames={{ dropdown: classes.dropdown, item: classes.menuItem }}
        >
          <Menu.Target>
            <UnstyledButton
              aria-label="Settings"
              title="Settings"
              data-active={inSettings || undefined}
              className={classes.item}
            >
              <IconSettings size={20} stroke={2} aria-hidden="true" />
            </UnstyledButton>
          </Menu.Target>
          <Menu.Dropdown>
            {settings.map((group) => (
              <div key={group.label ?? "account"}>
                <Menu.Label>{group.label ?? "Settings"}</Menu.Label>
                {group.items.map((item) => (
                  <Menu.Item
                    key={item.to}
                    component={Link}
                    to={item.to}
                    leftSection={<item.icon size={16} stroke={1.5} />}
                    rightSection={
                      item.badge === "tasks" ? (
                        <TaskNotificationBadge variant="compact" />
                      ) : undefined
                    }
                    data-active={isNavActive(item, currentPath) || undefined}
                  >
                    {item.label}
                  </Menu.Item>
                ))}
              </div>
            ))}
          </Menu.Dropdown>
        </Menu>
      </div>

      <div className={classes.divider} />
      <Tooltip label="Logout" position="right" openDelay={300}>
        <UnstyledButton
          aria-label="Logout"
          onClick={onLogout}
          className={`${classes.item} ${classes.logout}`}
        >
          <IconLogout size={20} stroke={2} aria-hidden="true" />
        </UnstyledButton>
      </Tooltip>
    </div>
  );
}
