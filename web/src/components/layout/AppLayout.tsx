import { AppShell } from "@mantine/core";
import { useDisclosure, useLocalStorage, useMediaQuery } from "@mantine/hooks";
import { useRef } from "react";
import { useLocation } from "react-router-dom";
import type { SearchInputHandle } from "@/components/search";
import { useSearchShortcut } from "@/hooks/useSearchShortcut";
import { Header } from "./Header";
import { OfflineBanner } from "./OfflineBanner";
import { PageErrorBoundary } from "./PageErrorBoundary";
import { PluginStatusBanner } from "./PluginStatusBanner";
import { Sidebar } from "./Sidebar";
import { HEADER_BOTTOM, RAIL_WIDTH, SHELL_INSET, SIDEBAR_WIDTH } from "./shell";

export { HEADER_BOTTOM, RAIL_WIDTH, SHELL_INSET, SIDEBAR_WIDTH };

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] =
    useDisclosure();
  // Collapsing the desktop sidebar shrinks it to an icon rail. The choice
  // is a standing preference, so it survives a reload; read synchronously
  // so a collapsed sidebar does not flash open first.
  const [desktopOpened, setDesktopOpened] = useLocalStorage({
    key: "codex-sidebar-expanded",
    defaultValue: true,
    getInitialValueInEffect: false,
  });
  const toggleDesktop = () => setDesktopOpened((opened) => !opened);
  const searchInputRef = useRef<SearchInputHandle>(null);
  const { pathname } = useLocation();

  // Below the navbar `breakpoint` (sm = 48em) the navbar collapses into a
  // fixed-position overlay (the burger "drawer"). When it's open we must lock
  // page scroll so swipes inside the menu don't bleed through to the main
  // content underneath. At >= 48em the navbar is part of the layout (toggled
  // by `desktopOpened`), so the lock must stay off even if `mobileOpened` is
  // left stale-true after a resize.
  const isPhone = useMediaQuery("(max-width: 47.99em)") ?? false;
  const navOverlayActive = isPhone && mobileOpened;
  // The phone drawer always shows the full list, whatever the desktop
  // preference says.
  const rail = !desktopOpened && !isPhone;

  // Enable 'S' keyboard shortcut to focus search bar
  useSearchShortcut({ searchInputRef });

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        // The sidebar floats one inset in from the edge, so the space
        // reserved for it is its width plus that inset; index.css draws it
        // narrower by the same amount. Below the breakpoint Mantine ignores
        // the width (the navbar is a full-width drawer).
        width: (rail ? RAIL_WIDTH : SIDEBAR_WIDTH) + SHELL_INSET,
        breakpoint: "sm",
        collapsed: { mobile: !mobileOpened },
      }}
      padding="md"
      data-desktop-nav={desktopOpened ? "open" : "closed"}
    >
      <Header
        mobileOpened={mobileOpened}
        toggleMobile={toggleMobile}
        toggleDesktop={toggleDesktop}
        searchInputRef={searchInputRef}
      />
      <Sidebar
        onNavigate={closeMobile}
        scrollLocked={navOverlayActive}
        rail={rail}
      />

      <AppShell.Main>
        <PluginStatusBanner />
        <OfflineBanner />
        <PageErrorBoundary resetKey={pathname}>{children}</PageErrorBoundary>
      </AppShell.Main>
    </AppShell>
  );
}
