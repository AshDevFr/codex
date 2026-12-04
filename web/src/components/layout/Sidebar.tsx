import {
  ActionIcon,
  AppShell,
  Box,
  Button,
  Collapse,
  Divider,
  Group,
  Menu,
  Modal,
  NavLink,
  RemoveScroll,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useLocalStorage, useMediaQuery } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import {
  IconBook,
  IconBooks,
  IconChevronRight,
  IconDotsVertical,
  IconLogout,
  IconPhoto,
  IconPlus,
  IconRadar,
  IconScan,
  IconSettings,
  IconTrashX,
} from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authApi } from "@/api/auth";
import { librariesApi } from "@/api/libraries";
import { userPluginsApi } from "@/api/userPlugins";
import { LibraryModal } from "@/components/forms/LibraryModal";
import { ReleasesNavBadge } from "@/components/layout/ReleasesNavBadge";
import { LibraryActionsMenu } from "@/components/library/LibraryActionsMenu";
import { VersionLabel } from "@/components/news/VersionLabel";
import { TaskNotificationBadge } from "@/components/TaskNotificationBadge";
import { MOBILE_MEDIA_QUERY } from "@/components/ui";
import { useAppInfo } from "@/hooks/useAppInfo";
import { useAppName } from "@/hooks/useAppName";
import { usePermissions } from "@/hooks/usePermissions";
import { useReleaseTrackingApplicability } from "@/hooks/useReleaseTrackingApplicability";
import { useAuthStore } from "@/store/authStore";
import { useLibraryPreferencesStore } from "@/store/libraryPreferencesStore";
import type { Library } from "@/types";
import { PERMISSIONS } from "@/types/permissions";
import classes from "./Sidebar.module.css";
import { SidebarRail } from "./SidebarRail";
import { isNavActive, PRIMARY_NAV, settingsNavGroups } from "./sidebarNav";

interface SidebarProps {
  /** Called when the user taps a navigation link, so the mobile drawer can auto-close. */
  onNavigate?: () => void;
  /**
   * When true, lock page scroll while the navbar is open as a mobile overlay,
   * so swipes inside the menu don't bleed through to the content underneath.
   */
  scrollLocked?: boolean;
  /**
   * Render as a narrow column of icons. For the collapsed desktop sidebar
   * only; the phone drawer always shows the full list.
   */
  rail?: boolean;
}

export function Sidebar({
  onNavigate,
  scrollLocked = false,
  rail = false,
}: SidebarProps = {}) {
  const appName = useAppName();
  const { data: appInfo } = useAppInfo();
  const navigate = useNavigate();
  const { pathname: currentPath } = useLocation();
  const queryClient = useQueryClient();
  const { clearAuth } = useAuthStore();
  // Read refreshToken lazily inside handleLogout so we always see the current
  // value, even if the user logged in within this mount.
  // Only subscribe to getLastTab action (doesn't cause re-renders since it's not state)
  const getLastTab = useLibraryPreferencesStore((state) => state.getLastTab);
  const { isAdmin, hasPermission } = usePermissions();
  const canEditLibrary = hasPermission(PERMISSIONS.LIBRARIES_WRITE);
  const canDeleteLibrary = hasPermission(PERMISSIONS.LIBRARIES_DELETE);
  const canWriteTasks = hasPermission(PERMISSIONS.TASKS_WRITE);
  const [addLibraryOpened, setAddLibraryOpened] = useState(false);
  const [editLibraryOpened, setEditLibraryOpened] = useState(false);
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(null);
  const [deleteConfirmOpened, setDeleteConfirmOpened] = useState(false);
  const [libraryToDelete, setLibraryToDelete] = useState<Library | null>(null);
  const [purgeConfirmOpened, setPurgeConfirmOpened] = useState(false);
  const [libraryToPurge, setLibraryToPurge] = useState<Library | null>(null);
  // With many libraries the list pushes Settings off screen. Whether it is
  // folded is a standing choice, so it is kept across reloads and read
  // synchronously to avoid the list flashing open first.
  const [librariesOpened, setLibrariesOpened] = useLocalStorage({
    key: "codex-sidebar-libraries-expanded",
    defaultValue: true,
    getInitialValueInEffect: false,
  });
  const [settingsOpened, setSettingsOpened] = useState(
    currentPath.startsWith("/settings"),
  );

  // Sync settingsOpened state when navigating to/from settings pages
  useEffect(() => {
    if (currentPath.startsWith("/settings")) {
      setSettingsOpened(true);
    }
  }, [currentPath]);

  // U4: Show a bottom fade cue on the mobile drawer when the nav overflows
  // (e.g. Settings is expanded and Users/Sharing Tags sit below the fold).
  // Driven by listening to scroll on the AppShell.Navbar element + a
  // ResizeObserver to catch content height changes when Settings toggles.
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY) ?? false;
  const navSectionRef = useRef<HTMLDivElement>(null);
  const [showScrollCue, setShowScrollCue] = useState(false);

  useEffect(() => {
    if (!isMobile) {
      setShowScrollCue(false);
      return;
    }
    // The scrollable element is the grow section itself (`.navSection`),
    // which scrolls internally so the footer below it stays pinned.
    const section = navSectionRef.current;
    if (!section) return;

    const update = () => {
      const overflowing = section.scrollHeight - section.clientHeight > 4;
      const atBottom =
        section.scrollTop + section.clientHeight >= section.scrollHeight - 4;
      setShowScrollCue(overflowing && !atBottom);
    };

    update();
    section.addEventListener("scroll", update, { passive: true });
    // The ResizeObserver catches content height changes (e.g. Settings
    // expand/collapse) that grow the section without a scroll event.
    const ro = new ResizeObserver(update);
    ro.observe(section);

    return () => {
      section.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [isMobile]);

  const { data: libraries } = useQuery({
    queryKey: ["libraries"],
    queryFn: librariesApi.getAll,
  });

  const { data: pluginData } = useQuery({
    queryKey: ["user-plugins"],
    queryFn: userPluginsApi.list,
    staleTime: 5 * 60_000,
  });
  const hasRecommendationPlugin = pluginData?.enabled?.some(
    (p) => p.connected && p.capabilities?.userRecommendationProvider === true,
  );
  const { data: releaseApplicability } = useReleaseTrackingApplicability();
  const hasReleasePlugin = releaseApplicability?.applicable === true;
  const primaryNav = PRIMARY_NAV.filter(
    (item) =>
      !item.requires ||
      (item.requires === "recommendations"
        ? hasRecommendationPlugin
        : hasReleasePlugin),
  );
  const settingsNav = settingsNavGroups(isAdmin);

  // Mutations for "All Libraries" actions
  const scanAllMutation = useMutation({
    mutationFn: ({
      libraryId,
      mode,
    }: {
      libraryId: string;
      mode: "normal" | "deep";
    }) => librariesApi.scan(libraryId, mode),
    onSuccess: (_, variables) => {
      notifications.show({
        title: "Scan started",
        message: `${variables.mode === "deep" ? "Deep" : "Normal"} scan has been initiated`,
        color: "blue",
      });
      queryClient.refetchQueries({ queryKey: ["libraries"] });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Scan failed",
        message: error.message || "Failed to start scan",
        color: "red",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (libraryId: string) => librariesApi.delete(libraryId),
    onSuccess: () => {
      notifications.show({
        title: "Success",
        message: "Library deleted successfully",
        color: "green",
      });
      queryClient.refetchQueries({ queryKey: ["libraries"] });
      setDeleteConfirmOpened(false);
      setLibraryToDelete(null);
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to delete library",
        color: "red",
      });
    },
  });

  const purgeMutation = useMutation({
    mutationFn: (libraryId: string) => librariesApi.purgeDeleted(libraryId),
    onSuccess: (count) => {
      notifications.show({
        title: "Success",
        message: `Purged ${count} deleted book${count !== 1 ? "s" : ""} from library`,
        color: "green",
      });
      queryClient.refetchQueries({ queryKey: ["libraries"] });
      setPurgeConfirmOpened(false);
      setLibraryToPurge(null);
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to purge deleted books",
        color: "red",
      });
    },
  });

  // "All Libraries" thumbnail mutations
  const generateMissingThumbnailsAllMutation = useMutation({
    mutationFn: (libraryId: string) =>
      librariesApi.generateMissingThumbnails(libraryId),
    onSuccess: () => {
      notifications.show({
        title: "Thumbnail generation started",
        message: "Missing thumbnails are being generated",
        color: "blue",
      });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Thumbnail generation failed",
        message: error.message || "Failed to start thumbnail generation",
        color: "red",
      });
    },
  });

  const regenerateAllThumbnailsAllMutation = useMutation({
    mutationFn: (libraryId: string) =>
      librariesApi.regenerateAllThumbnails(libraryId),
    onSuccess: () => {
      notifications.show({
        title: "Thumbnail regeneration started",
        message: "All book thumbnails are being regenerated",
        color: "blue",
      });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Thumbnail regeneration failed",
        message: error.message || "Failed to start thumbnail regeneration",
        color: "red",
      });
    },
  });

  const generateMissingSeriesThumbnailsAllMutation = useMutation({
    mutationFn: (libraryId: string) =>
      librariesApi.generateMissingSeriesThumbnails(libraryId),
    onSuccess: () => {
      notifications.show({
        title: "Series thumbnail generation started",
        message: "Missing series thumbnails are being generated",
        color: "blue",
      });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Series thumbnail generation failed",
        message: error.message || "Failed to start series thumbnail generation",
        color: "red",
      });
    },
  });

  const regenerateAllSeriesThumbnailsAllMutation = useMutation({
    mutationFn: (libraryId: string) =>
      librariesApi.regenerateAllSeriesThumbnails(libraryId),
    onSuccess: () => {
      notifications.show({
        title: "Series thumbnail regeneration started",
        message: "All series thumbnails are being regenerated",
        color: "blue",
      });
    },
    onError: (error: Error) => {
      notifications.show({
        title: "Series thumbnail regeneration failed",
        message:
          error.message || "Failed to start series thumbnail regeneration",
        color: "red",
      });
    },
  });

  const handleScanAll = (mode: "normal" | "deep") => {
    if (!libraries) return;
    libraries.forEach((library) => {
      scanAllMutation.mutate({ libraryId: library.id, mode });
    });
  };

  const handleGenerateAllMissingThumbnails = () => {
    if (!libraries) return;
    libraries.forEach((library) => {
      generateMissingThumbnailsAllMutation.mutate(library.id);
    });
  };

  const handleRegenerateAllThumbnails = () => {
    if (!libraries) return;
    libraries.forEach((library) => {
      regenerateAllThumbnailsAllMutation.mutate(library.id);
    });
  };

  const handleGenerateAllMissingSeriesThumbnails = () => {
    if (!libraries) return;
    libraries.forEach((library) => {
      generateMissingSeriesThumbnailsAllMutation.mutate(library.id);
    });
  };

  const handleRegenerateAllSeriesThumbnails = () => {
    if (!libraries) return;
    libraries.forEach((library) => {
      regenerateAllSeriesThumbnailsAllMutation.mutate(library.id);
    });
  };

  const handlePurgeAllDeleted = () => {
    if (!libraries) return;
    libraries.forEach((library) => {
      purgeMutation.mutate(library.id);
    });
  };

  const handleEditLibrary = (library: Library) => {
    setSelectedLibrary(library);
    setEditLibraryOpened(true);
  };

  const handleDeleteLibrary = (library: Library) => {
    setLibraryToDelete(library);
    setDeleteConfirmOpened(true);
  };

  const confirmDelete = () => {
    if (libraryToDelete) {
      deleteMutation.mutate(libraryToDelete.id);
    }
  };

  const handlePurgeDeleted = (library: Library) => {
    setLibraryToPurge(library);
    setPurgeConfirmOpened(true);
  };

  const confirmPurge = () => {
    if (libraryToPurge) {
      purgeMutation.mutate(libraryToPurge.id);
    }
  };

  const handleLogout = async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    await authApi.logout(refreshToken);
    clearAuth();
    navigate("/login");
    onNavigate?.();
  };

  return (
    <>
      {/* `forwardProps` attaches RemoveScroll's scroll/wheel/touch capture
          handlers directly to the navbar (no extra wrapper div, no class/style
          override), letting the menu scroll internally while the page behind it
          stays locked. Enabled only while the navbar is an open mobile overlay. */}
      <RemoveScroll enabled={scrollLocked} forwardProps>
        <AppShell.Navbar p={rail ? 0 : "md"}>
          {rail ? (
            <SidebarRail
              appName={appName}
              currentPath={currentPath}
              primary={primaryNav}
              libraries={libraries ?? []}
              libraryPath={(id) =>
                `/libraries/${id}/${getLastTab(id) || (id === "all" ? "series" : "recommended")}`
              }
              settings={settingsNav}
              onLogout={handleLogout}
            />
          ) : (
            <>
              {/* From `sm` up the sidebar is a full-height panel and carries
              the app name; on phones the header shows it instead. */}
              <AppShell.Section visibleFrom="sm" className={classes.brand}>
                <span className={classes.brandMark} aria-hidden="true">
                  <IconBook size={18} stroke={2} />
                </span>
                <Text fz={18} fw={700} lts="-0.01em" truncate>
                  {appName}
                </Text>
              </AppShell.Section>
              <AppShell.Section
                grow
                ref={navSectionRef}
                className={classes.navSection}
              >
                <Stack gap="xs" className={classes.navStack}>
                  {primaryNav.map((item) => (
                    <NavLink
                      key={item.to}
                      component={Link}
                      to={item.to}
                      label={item.label}
                      leftSection={<item.icon size={20} stroke={2} />}
                      active={isNavActive(item, currentPath)}
                      rightSection={
                        item.badge === "releases" ? (
                          <ReleasesNavBadge />
                        ) : undefined
                      }
                      onClick={onNavigate}
                    />
                  ))}
                  <NavLink
                    component={Link}
                    to={`/libraries/all/${getLastTab("all") || "series"}`}
                    label="Libraries"
                    className={classes.foldRow}
                    leftSection={
                      // The section icon doubles as the fold control: the
                      // stylesheet swaps it for a chevron on hover or focus,
                      // and whenever the list is folded or there is no hover
                      // to rely on.
                      <UnstyledButton
                        className={classes.foldToggle}
                        data-expanded={librariesOpened}
                        aria-label={
                          librariesOpened
                            ? "Collapse libraries"
                            : "Expand libraries"
                        }
                        aria-expanded={librariesOpened}
                        aria-controls="sidebar-library-list"
                        onClick={(e: React.MouseEvent) => {
                          // Inside the Libraries link: toggling must not
                          // follow it, or close the phone drawer.
                          e.preventDefault();
                          e.stopPropagation();
                          setLibrariesOpened((opened) => !opened);
                        }}
                      >
                        <IconBooks
                          size={20}
                          stroke={2}
                          className={classes.foldIcon}
                        />
                        <IconChevronRight
                          size={18}
                          stroke={2}
                          className={classes.foldChevron}
                        />
                      </UnstyledButton>
                    }
                    active={
                      currentPath.startsWith("/libraries/all") ||
                      (!librariesOpened &&
                        currentPath.startsWith("/libraries/"))
                    }
                    onClick={onNavigate}
                    data-section-break="true"
                    rightSection={
                      canEditLibrary && (
                        <Group gap={4} wrap="nowrap">
                          <ActionIcon
                            variant="subtle"
                            size="sm"
                            onClick={(e: React.MouseEvent) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setAddLibraryOpened(true);
                            }}
                            title="Add Library"
                          >
                            <IconPlus size={16} />
                          </ActionIcon>
                          <Menu shadow="md" width={200} position="bottom-end">
                            <Menu.Target>
                              <ActionIcon
                                variant="subtle"
                                size="sm"
                                onClick={(e: React.MouseEvent) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                                title="Options"
                              >
                                <IconDotsVertical size={16} />
                              </ActionIcon>
                            </Menu.Target>

                            <Menu.Dropdown>
                              <Menu.Item
                                leftSection={<IconScan size={16} />}
                                onClick={(e: React.MouseEvent) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleScanAll("normal");
                                }}
                              >
                                Scan All Libraries
                              </Menu.Item>
                              <Menu.Item
                                leftSection={<IconRadar size={16} />}
                                onClick={(e: React.MouseEvent) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleScanAll("deep");
                                }}
                              >
                                Scan All Libraries (Deep)
                              </Menu.Item>
                              {canWriteTasks && (
                                <>
                                  <Menu.Divider />
                                  <Menu.Label>Book Thumbnails</Menu.Label>
                                  <Menu.Item
                                    leftSection={<IconPhoto size={16} />}
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleGenerateAllMissingThumbnails();
                                    }}
                                    disabled={
                                      generateMissingThumbnailsAllMutation.isPending
                                    }
                                  >
                                    Generate Missing
                                  </Menu.Item>
                                  <Menu.Item
                                    leftSection={<IconPhoto size={16} />}
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleRegenerateAllThumbnails();
                                    }}
                                    disabled={
                                      regenerateAllThumbnailsAllMutation.isPending
                                    }
                                  >
                                    Regenerate All
                                  </Menu.Item>
                                  <Menu.Divider />
                                  <Menu.Label>Series Thumbnails</Menu.Label>
                                  <Menu.Item
                                    leftSection={<IconPhoto size={16} />}
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleGenerateAllMissingSeriesThumbnails();
                                    }}
                                    disabled={
                                      generateMissingSeriesThumbnailsAllMutation.isPending
                                    }
                                  >
                                    Generate Missing
                                  </Menu.Item>
                                  <Menu.Item
                                    leftSection={<IconPhoto size={16} />}
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleRegenerateAllSeriesThumbnails();
                                    }}
                                    disabled={
                                      regenerateAllSeriesThumbnailsAllMutation.isPending
                                    }
                                  >
                                    Regenerate All
                                  </Menu.Item>
                                  <Menu.Divider />
                                  <Menu.Item
                                    leftSection={<IconTrashX size={16} />}
                                    color="orange"
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handlePurgeAllDeleted();
                                    }}
                                  >
                                    Purge All Deleted Books
                                  </Menu.Item>
                                </>
                              )}
                            </Menu.Dropdown>
                          </Menu>
                        </Group>
                      )
                    }
                  />
                  <Collapse in={librariesOpened} id="sidebar-library-list">
                    {libraries && libraries.length > 0 ? (
                      libraries.map((library) => (
                        <NavLink
                          key={library.id}
                          component={Link}
                          to={`/libraries/${library.id}/${getLastTab(library.id) || "recommended"}`}
                          label={library.name}
                          active={currentPath.startsWith(
                            `/libraries/${library.id}/`,
                          )}
                          onClick={onNavigate}
                          data-no-accent="true"
                          styles={{
                            root: { paddingLeft: 48 },
                            label: { textTransform: "capitalize" },
                          }}
                          rightSection={
                            (canEditLibrary || canDeleteLibrary) && (
                              <Menu
                                shadow="md"
                                width={200}
                                position="right-start"
                              >
                                <Menu.Target>
                                  <ActionIcon
                                    variant="subtle"
                                    size="xs"
                                    onClick={(e: React.MouseEvent) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    title="Library options"
                                  >
                                    <IconDotsVertical size={14} />
                                  </ActionIcon>
                                </Menu.Target>
                                <LibraryActionsMenu
                                  library={library}
                                  onEdit={() => handleEditLibrary(library)}
                                  onDelete={() => handleDeleteLibrary(library)}
                                  onPurge={() => handlePurgeDeleted(library)}
                                />
                              </Menu>
                            )
                          }
                        />
                      ))
                    ) : (
                      <NavLink
                        label="No libraries"
                        disabled
                        data-no-accent="true"
                        styles={{ root: { paddingLeft: 32 } }}
                      />
                    )}
                  </Collapse>

                  <NavLink
                    label="Settings"
                    className={classes.foldRow}
                    data-own-chevron="hidden"
                    aria-expanded={settingsOpened}
                    leftSection={
                      <span
                        className={classes.foldToggle}
                        data-expanded={settingsOpened}
                        aria-hidden="true"
                      >
                        <IconSettings
                          size={20}
                          stroke={2}
                          className={classes.foldIcon}
                        />
                        <IconChevronRight
                          size={18}
                          stroke={2}
                          className={classes.foldChevron}
                        />
                      </span>
                    }
                    opened={settingsOpened}
                    onChange={setSettingsOpened}
                    childrenOffset={32}
                    active={currentPath.startsWith("/settings")}
                    data-section-break="true"
                  >
                    {settingsNav.map((group) => (
                      <Fragment key={group.label ?? "account"}>
                        {group.label && (
                          <Divider
                            label={group.label}
                            labelPosition="left"
                            my="xs"
                            styles={{
                              label: { fontSize: 11, fontWeight: 600 },
                            }}
                          />
                        )}
                        {group.items.map((item) => (
                          <NavLink
                            key={item.to}
                            component={Link}
                            to={item.to}
                            label={item.label}
                            leftSection={<item.icon size={16} stroke={1.5} />}
                            active={isNavActive(item, currentPath)}
                            rightSection={
                              item.badge === "tasks" ? (
                                <TaskNotificationBadge variant="compact" />
                              ) : undefined
                            }
                            onClick={onNavigate}
                          />
                        ))}
                      </Fragment>
                    ))}
                  </NavLink>
                </Stack>
              </AppShell.Section>

              {/* U4: bottom fade cue indicating the nav scrolls (mobile only, when
            overflowing and not at the bottom). Sits between the grow section
            and the pinned footer so it visually trails the scrollable area. */}
              {showScrollCue && (
                <Box
                  aria-hidden="true"
                  data-testid="sidebar-scroll-cue"
                  style={{
                    position: "sticky",
                    bottom: 0,
                    height: 24,
                    marginTop: -24,
                    marginLeft: "calc(var(--mantine-spacing-md) * -1)",
                    marginRight: "calc(var(--mantine-spacing-md) * -1)",
                    background:
                      "linear-gradient(to top, var(--panel-bg), transparent)",
                    pointerEvents: "none",
                    flexShrink: 0,
                    zIndex: 1,
                  }}
                />
              )}

              <AppShell.Section>
                <footer className={classes.footer} data-testid="sidebar-footer">
                  <NavLink
                    label="Logout"
                    leftSection={<IconLogout size={20} stroke={2} />}
                    onClick={handleLogout}
                    color="red"
                  />
                  {appInfo?.version && (
                    <VersionLabel version={appInfo.version} />
                  )}
                </footer>
              </AppShell.Section>
            </>
          )}
        </AppShell.Navbar>
      </RemoveScroll>

      <LibraryModal
        opened={addLibraryOpened}
        onClose={(createdLibrary) => {
          setAddLibraryOpened(false);
          // Navigate to the newly created library if one was created
          if (createdLibrary) {
            const lastTab = getLastTab(createdLibrary.id) || "series";
            navigate(`/libraries/${createdLibrary.id}/${lastTab}`);
          }
        }}
      />

      <LibraryModal
        opened={editLibraryOpened}
        onClose={() => {
          setEditLibraryOpened(false);
          setSelectedLibrary(null);
        }}
        library={selectedLibrary}
      />

      <Modal
        opened={deleteConfirmOpened}
        onClose={() => {
          setDeleteConfirmOpened(false);
          setLibraryToDelete(null);
        }}
        title="Delete Library"
        centered
      >
        <Stack gap="md">
          <Text>
            Are you sure you want to delete{" "}
            <strong>{libraryToDelete?.name}</strong>?
          </Text>
          <Text size="sm" c="dimmed">
            This will remove the library from {appName}. The files on disk will
            not be deleted.
          </Text>
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setDeleteConfirmOpened(false);
                setLibraryToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              color="red"
              onClick={confirmDelete}
              loading={deleteMutation.isPending}
            >
              Delete Library
            </Button>
          </Group>
        </Stack>
      </Modal>

      <Modal
        opened={purgeConfirmOpened}
        onClose={() => {
          setPurgeConfirmOpened(false);
          setLibraryToPurge(null);
        }}
        title="Purge Deleted Books"
        centered
      >
        <Stack gap="md">
          <Text>
            Are you sure you want to permanently delete all soft-deleted books
            from <strong>{libraryToPurge?.name}</strong>?
          </Text>
          <Text size="sm" c="dimmed">
            This action cannot be undone. All books marked as deleted will be
            permanently removed from the database.
          </Text>
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setPurgeConfirmOpened(false);
                setLibraryToPurge(null);
              }}
            >
              Cancel
            </Button>
            <Button
              color="orange"
              onClick={confirmPurge}
              loading={purgeMutation.isPending}
            >
              Purge Deleted Books
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
