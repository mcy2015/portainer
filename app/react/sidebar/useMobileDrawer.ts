import { useEffect, useRef } from 'react';
import { useCurrentStateAndParams } from '@uirouter/react';

/** Set on <html> while the mobile drawer is open, so the page behind it cannot scroll. */
export const MOBILE_DRAWER_CLASS = 'mobile-drawer-open';

export const MOBILE_TABBAR_CLASS = 'mobile-tabbar-present';

/**
 * Side effects of the mobile navigation drawer being open:
 * `Escape` closes it and the page behind it is locked.
 *
 * The lock goes on <html>, not <body>: `html { overflow-y: scroll }` stops the body's
 * overflow from propagating to the viewport, and a clipped body would reset the scroll position.
 */
export function useMobileDrawerEffects(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const root = document.documentElement;

    document.addEventListener('keydown', onKeyDown);
    root.classList.add(MOBILE_DRAWER_CLASS);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root.classList.remove(MOBILE_DRAWER_CLASS);
    };
  }, [isOpen, onClose]);
}

/** Navigating from the drawer (or anywhere else) always puts it away. */
export function useCloseDrawerOnNavigation(closeDrawer: () => void) {
  const { state: { name: stateName = '' } = {}, params } =
    useCurrentStateAndParams();

  // only specific params: the `params` object is a new object on every render
  const endpointId = params.endpointId;

  useEffect(() => {
    closeDrawer();
  }, [closeDrawer, stateName, endpointId]);
}

/**
 * Focus management of the mobile drawer: the close button gets focus when it opens,
 * and focus goes back to the `More` tab that opened it when it closes.
 */
export function useDrawerFocus({
  isMobile,
  isDrawerOpen,
  closeButtonRef,
}: {
  isMobile: boolean;
  isDrawerOpen: boolean;
  closeButtonRef: React.RefObject<HTMLElement>;
}) {
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!isMobile) {
      wasOpen.current = false;
      return;
    }

    if (isDrawerOpen) {
      closeButtonRef.current?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      document
        .querySelector<HTMLElement>('[data-cy="mobile-tab-more"]')
        ?.focus({ preventScroll: true });
    }

    wasOpen.current = isDrawerOpen;
  }, [isMobile, isDrawerOpen, closeButtonRef]);
}

/** Marks <html> while the bottom tab bar is rendered, so pages can keep their last elements above it. */
export function useTabbarPresentClass() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(MOBILE_TABBAR_CLASS);
    return () => root.classList.remove(MOBILE_TABBAR_CLASS);
  }, []);
}
