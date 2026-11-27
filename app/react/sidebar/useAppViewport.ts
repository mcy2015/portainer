import { useEffect } from 'react';
import { useStore } from 'zustand';

import { sidebarStore } from './sidebarStore';

/** CSS variables kept in sync with the layout viewport size (px). */
export const APP_VIEWPORT_WIDTH_VAR = '--app-viewport-width';
export const APP_VIEWPORT_HEIGHT_VAR = '--app-viewport-height';

function sync() {
  const root = document.documentElement;
  root.style.setProperty(APP_VIEWPORT_WIDTH_VAR, `${root.clientWidth}px`);
  root.style.setProperty(APP_VIEWPORT_HEIGHT_VAR, `${root.clientHeight}px`);
}

function clear() {
  const root = document.documentElement;
  root.style.removeProperty(APP_VIEWPORT_WIDTH_VAR);
  root.style.removeProperty(APP_VIEWPORT_HEIGHT_VAR);
}

/**
 * Pins the layout viewport size to CSS variables on <html>, in the mobile layout only.
 *
 * On mobile browsers the initial containing block of `position: fixed` elements grows to the
 * overflowing page content, which pushes bottom-pinned elements (tab bar, sticky footers) off
 * screen. Sizing them with these variables keeps them on screen. Call once, in SidebarProvider.
 */
export function useAppViewport() {
  const isMobile = useStore(sidebarStore, (state) => state.isMobile);

  useEffect(() => {
    if (!isMobile) {
      return undefined;
    }

    let frame: number | undefined;

    function onResize() {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      frame = requestAnimationFrame(sync);
    }

    sync();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      clear();
    };
  }, [isMobile]);
}
