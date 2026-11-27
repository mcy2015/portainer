import { useCurrentStateAndParams } from '@uirouter/react';
import clsx from 'clsx';
import { useStore } from 'zustand';

import { Icon } from '@@/Icon';
import { Link } from '@@/Link';

import { sidebarStore } from '../sidebarStore';
import { useTabbarPresentClass } from '../useMobileDrawer';
import { MOBILE_DRAWER_ID } from '../mobile-layout';

import { getActiveTabId, MobileTab, MobileTabId, useMobileTabs } from './tabs';
import styles from './MobileTabBar.module.css';

export interface ViewProps {
  tabs: MobileTab[];
  activeId: MobileTabId;
  isDrawerOpen: boolean;
  onOpenDrawer(): void;
}

/**
 * Bottom navigation of the mobile layout. Rendered by the Sidebar next to the drawer,
 * so pages without a sidebar (login, logout, kubectl shell) have no tab bar either.
 */
export function MobileTabBar() {
  useTabbarPresentClass();

  const { state: { name: stateName = '' } = {}, params } =
    useCurrentStateAndParams();
  const tabs = useMobileTabs(params);
  const activeId = getActiveTabId(tabs, stateName);
  const isDrawerOpen = useStore(sidebarStore, (state) => state.isMobileOpen);
  const setMobileOpen = useStore(sidebarStore, (state) => state.setMobileOpen);

  return (
    <MobileTabBarView
      tabs={tabs}
      activeId={activeId}
      isDrawerOpen={isDrawerOpen}
      onOpenDrawer={() => setMobileOpen(true)}
    />
  );
}

export function MobileTabBarView({
  tabs,
  activeId,
  isDrawerOpen,
  onOpenDrawer,
}: ViewProps) {
  return (
    <nav
      className={clsx(
        styles.root,
        'flex items-stretch justify-center',
        'border-t border-solid border-[var(--border-widget)] bg-[var(--bg-widget-color)]'
      )}
      aria-label="Primary"
      data-cy="mobile-tabbar"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        const className = clsx(
          styles.tab,
          'no-underline hover:no-underline focus:no-underline',
          isActive
            ? 'text-blue-8 th-highcontrast:text-blue-5 th-dark:text-blue-5'
            : 'text-gray-7 th-highcontrast:text-white th-dark:text-gray-warm-5'
        );

        const content = (
          <>
            <Icon icon={tab.icon} size="lg" />
            <span className={clsx(styles.label, 'text-xs leading-none')}>
              {tab.label}
            </span>
          </>
        );

        if (!tab.to) {
          return (
            <button
              key={tab.id}
              type="button"
              className={className}
              onClick={onOpenDrawer}
              aria-haspopup="dialog"
              aria-controls={MOBILE_DRAWER_ID}
              aria-expanded={isDrawerOpen}
              aria-label={tab.label}
              // no aria-current on a button: this marks "the current page lives in the drawer"
              data-active={isActive || undefined}
              data-cy={`mobile-tab-${tab.id}`}
            >
              {content}
            </button>
          );
        }

        return (
          <Link
            key={tab.id}
            to={tab.to}
            params={tab.params}
            className={className}
            aria-current={isActive ? 'page' : undefined}
            data-cy={`mobile-tab-${tab.id}`}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
