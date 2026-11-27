import { useEffect } from 'react';
import { useStore } from 'zustand';

import { MOBILE_LAYOUT_MEDIA_QUERY } from './mobile-layout';
import { sidebarStore } from './sidebarStore';

/**
 * Keeps `sidebarStore.isMobile` in sync with the mobile layout media query.
 * Call it once, from the component that owns the sidebar store (SidebarProvider).
 */
export function useSyncMobileLayout() {
  const setMobile = useStore(sidebarStore, (state) => state.setMobile);

  useEffect(() => {
    if (window.ddExtension || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQueryList = window.matchMedia(MOBILE_LAYOUT_MEDIA_QUERY);

    function onChange(event: MediaQueryListEvent) {
      setMobile(event.matches);
    }

    setMobile(mediaQueryList.matches);

    // Safari < 14 only has the deprecated addListener
    if (typeof mediaQueryList.addEventListener === 'function') {
      mediaQueryList.addEventListener('change', onChange);
      return () => mediaQueryList.removeEventListener('change', onChange);
    }

    mediaQueryList.addListener(onChange);
    return () => mediaQueryList.removeListener(onChange);
  }, [setMobile]);
}
