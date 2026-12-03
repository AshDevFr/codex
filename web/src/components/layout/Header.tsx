import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Text,
  useComputedColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconAdjustmentsHorizontal,
  IconLayoutSidebar,
  IconMoon,
  IconSearch,
  IconSun,
} from "@tabler/icons-react";
import { type RefObject, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NewsButton } from "@/components/news/NewsButton";
import {
  MobileSearchSheet,
  SearchInput,
  type SearchInputHandle,
} from "@/components/search";
import { useAppName } from "@/hooks/useAppName";
import { useUserPreferencesStore } from "@/store/userPreferencesStore";
import classes from "./Header.module.css";

interface HeaderProps {
  mobileOpened: boolean;
  toggleMobile: () => void;
  toggleDesktop: () => void;
  searchInputRef?: RefObject<SearchInputHandle | null>;
}

export function Header({
  mobileOpened,
  toggleMobile,
  toggleDesktop,
  searchInputRef,
}: HeaderProps) {
  const appName = useAppName();
  const navigate = useNavigate();
  const computedColorScheme = useComputedColorScheme("dark");
  const setPreference = useUserPreferencesStore((state) => state.setPreference);
  const [
    searchSheetOpened,
    { open: openSearchSheet, close: closeSearchSheet },
  ] = useDisclosure(false);
  const [themeIconSpinning, setThemeIconSpinning] = useState(false);

  // Clear the spin marker after the keyframe completes so the next toggle
  // can re-trigger the animation. 400ms matches the keyframe duration in
  // index.css; the small buffer covers compositor scheduling.
  useEffect(() => {
    if (!themeIconSpinning) return;
    const timer = window.setTimeout(() => setThemeIconSpinning(false), 450);
    return () => window.clearTimeout(timer);
  }, [themeIconSpinning]);

  const toggleColorScheme = () => {
    setThemeIconSpinning(true);
    // Toggle between light and dark (not system) for explicit user action
    setPreference(
      "ui.theme",
      computedColorScheme === "dark" ? "light" : "dark",
    );
  };

  return (
    <AppShell.Header>
      <div className={classes.bar}>
        <Burger
          opened={mobileOpened}
          onClick={toggleMobile}
          hiddenFrom="sm"
          size="md"
          aria-label={mobileOpened ? "Close navigation" : "Open navigation"}
        />
        <ActionIcon
          variant="subtle"
          color="gray"
          onClick={toggleDesktop}
          visibleFrom="sm"
          size={44}
          radius={10}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <IconLayoutSidebar size={20} stroke={1.8} />
        </ActionIcon>
        {/* From `sm` up the name lives at the top of the sidebar; on a
            phone the sidebar is a closed drawer, so it stays here. */}
        <Text size="xl" fw={700} truncate hiddenFrom="sm">
          {appName}
        </Text>
        <Box className={classes.divider} visibleFrom="sm" aria-hidden="true" />

        <div className={classes.search}>
          <SearchInput ref={searchInputRef} width="100%" />
        </div>

        <div className={classes.actions} data-testid="header-actions">
          <ActionIcon
            variant="default"
            onClick={() => navigate("/search")}
            visibleFrom="xs"
            aria-label="Advanced search"
            title="Advanced search"
          >
            <IconAdjustmentsHorizontal size={18} stroke={1.8} />
          </ActionIcon>

          <ActionIcon
            variant="default"
            onClick={openSearchSheet}
            hiddenFrom="xs"
            aria-label="Open search"
            title="Search"
          >
            <IconSearch size={18} stroke={1.8} />
          </ActionIcon>

          <NewsButton />

          <ActionIcon
            variant="default"
            onClick={toggleColorScheme}
            aria-label="Toggle color scheme"
            title="Toggle color scheme"
          >
            <span
              className={`theme-toggle-icon${
                themeIconSpinning ? " theme-toggle-icon--spinning" : ""
              }`}
            >
              {computedColorScheme === "dark" ? (
                <IconSun size={18} stroke={1.8} />
              ) : (
                <IconMoon size={18} stroke={1.8} />
              )}
            </span>
          </ActionIcon>
        </div>
      </div>

      <MobileSearchSheet
        opened={searchSheetOpened}
        onClose={closeSearchSheet}
      />
    </AppShell.Header>
  );
}
