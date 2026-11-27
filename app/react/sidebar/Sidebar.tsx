import clsx from 'clsx';
import { Home, X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { useStore } from 'zustand';

import { useIsEdgeAdmin, useIsPureAdmin } from '@/react/hooks/useUser';
import { useIsCurrentUserTeamLeader } from '@/portainer/users/queries';
import { usePublicSettings } from '@/react/portainer/settings/queries';

import styles from './Sidebar.module.css';
import './mobile-layout.css';
import { EdgeComputeSidebar } from './EdgeComputeSidebar';
import { EnvironmentSidebar } from './EnvironmentSidebar';
import { SettingsSidebar } from './SettingsSidebar';
import { SidebarItem } from './SidebarItem';
import { Footer } from './Footer';
import { Header } from './Header';
import { SidebarProvider, useSidebarState } from './useSidebarState';
import { UpgradeBEBannerWrapper } from './UpgradeBEBanner';
import { AppDeliverySidebar } from './AppDeliverySidebar';
import { MobileTabBar } from './MobileTabBar';
import { sidebarStore } from './sidebarStore';
import { MOBILE_DRAWER_ID } from './mobile-layout';
import {
  useCloseDrawerOnNavigation,
  useDrawerFocus,
  useMobileDrawerEffects,
} from './useMobileDrawer';
import { MobileSidebarOverlay } from './MobileSidebarOverlay';

export function Sidebar() {
  return (
    /* in the future (when we remove r2a) this should wrap the whole app - to change root styles */
    <SidebarProvider>
      <InnerSidebar />
    </SidebarProvider>
  );
}

function InnerSidebar() {
  const isPureAdmin = useIsPureAdmin();
  const isAdminQuery = useIsEdgeAdmin({ noEnvScope: true });
  const isTeamLeader = useIsCurrentUserTeamLeader();
  const { isOpen } = useSidebarState();

  const isMobile = useStore(sidebarStore, (state) => state.isMobile);
  const isDrawerOpen = useStore(sidebarStore, (state) => state.isMobileOpen);
  const setMobileOpen = useStore(sidebarStore, (state) => state.setMobileOpen);
  const closeDrawer = useCallback(() => setMobileOpen(false), [setMobileOpen]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useCloseDrawerOnNavigation(closeDrawer);
  useMobileDrawerEffects(isMobile && isDrawerOpen, closeDrawer);
  useDrawerFocus({ isMobile, isDrawerOpen, closeButtonRef });

  const settingsQuery = usePublicSettings();

  if (!settingsQuery.data || isAdminQuery.isLoading) {
    return null;
  }

  const { isAdmin } = isAdminQuery;

  const { LogoURL } = settingsQuery.data;

  const isDrawerHidden = isMobile && !isDrawerOpen;

  return (
    <>
      {isMobile && isDrawerOpen && (
        <MobileSidebarOverlay onClose={closeDrawer} />
      )}

      <div
        id={MOBILE_DRAWER_ID}
        className={clsx(styles.root, 'sidebar flex flex-col', {
          [styles.mobileOpen]: isMobile && isDrawerOpen,
        })}
        // the off-screen drawer stays out of the tab order and the accessibility tree.
        // `inert` is passed as a string in a spread: React 17 drops unknown boolean attributes,
        // so `inert={false}` would never render either - only the attribute's presence matters.
        // eslint-disable-next-line react/jsx-props-no-spreading
        {...(isDrawerHidden
          ? { inert: '', 'aria-hidden': 'true' }
          : isMobile && {
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': 'Navigation',
            })}
      >
        <UpgradeBEBannerWrapper />
        <nav
          className={clsx(
            styles.nav,
            'flex flex-1 flex-col overflow-y-auto py-5 pl-5',
            { 'pr-5': isOpen }
          )}
          aria-label="Main"
          // a link of the drawer must close it, even when ui-router ignores a same-state
          // transition; links opening a new tab keep the drawer
          onClickCapture={(event) => {
            if ((event.target as Element).closest('a:not([target="_blank"])')) {
              closeDrawer();
            }
          }}
        >
          {/* the drawer close button sits on the logo row: the banner above can be absent or dismissed */}
          <div className="relative">
            <Header logo={LogoURL} />
            {isMobile && (
              <button
                ref={closeButtonRef}
                type="button"
                className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded border-0 bg-transparent text-white"
                onClick={closeDrawer}
                aria-label="Close navigation"
                data-cy="mobile-drawer-close"
              >
                <X />
              </button>
            )}
          </div>
          {/* negative margin + padding -> scrollbar won't hide the content */}
          <div
            className={clsx(
              styles.navListContainer,
              'mt-6 flex-1 overflow-y-auto [color-scheme:light] be:[color-scheme:dark] th-highcontrast:[color-scheme:dark] th-dark:[color-scheme:dark]',
              { '-mr-5 pr-5': isOpen }
            )}
          >
            <ul className={clsx('space-y-5', { 'w-[32px]': !isOpen })}>
              <SidebarItem
                to="portainer.home"
                icon={Home}
                label="Home"
                data-cy="portainerSidebar-home"
              />

              <EnvironmentSidebar />

              <AppDeliverySidebar />

              {isAdmin && <EdgeComputeSidebar />}

              <SettingsSidebar
                isPureAdmin={isPureAdmin}
                isAdmin={isAdmin}
                isTeamLeader={isTeamLeader}
              />
            </ul>
          </div>
          <div className="mt-auto pt-8">
            <Footer />
          </div>
        </nav>
      </div>

      {/* sibling of the drawer on purpose: a `transform` on an ancestor would become the containing block of `position: fixed` */}
      {isMobile && <MobileTabBar />}
    </>
  );
}
