import { useEffect } from 'react';
import { useStore } from 'zustand';

import { sidebarStore } from './sidebarStore';

/** CSS variables keeping the on-screen viewport in sync (px). See useAppViewport. */
export const APP_VIEWPORT_WIDTH_VAR = '--app-viewport-width';
export const APP_VIEWPORT_HEIGHT_VAR = '--app-viewport-height';

/**
 * On-screen viewport as its far edge, counted from the top-left of the containing block of
 * `position: fixed` elements: an element anchored at 0 and sized with these values ends exactly
 * where the screen ends, whether the visual viewport is scrolled (pinch zoom, keyboard) or the
 * containing block is larger than the screen (page overflow).
 */
function getVisualViewport(): [width: number, height: number] {
  const viewport = window.visualViewport;
  if (viewport) {
    return [
      viewport.offsetLeft + viewport.width,
      viewport.offsetTop + viewport.height,
    ];
  }

  const root = document.documentElement;
  return [root.clientWidth, root.clientHeight];
}

/**
 * Pins the on-screen viewport to CSS variables on <html>, in the mobile layout only.
 *
 * `100%` of a fixed element is not the visible height: the containing block grows with
 * overflowing page content (the minimum page scale drops) and on Android it follows the browser
 * toolbar, while `documentElement.clientHeight` stays at the toolbar-shown size. Pinning
 * bottom elements with `bottom: max(0px, calc(100% - var(--app-viewport-height)))` and sizing
 * full-height ones with `min(var(...), 100%)` keeps them on screen in every case.
 * Call once, in SidebarProvider.
 */
export function useAppViewport() {
  const isMobile = useStore(sidebarStore, (state) => state.isMobile);

  useEffect(() => {
    if (!isMobile) {
      return undefined;
    }

    const root = document.documentElement;
    const viewport = window.visualViewport;
    let frame: number | undefined;
    let pinnedWidth = '';
    let pinnedHeight = '';

    function sync() {
      frame = undefined;
      const [width, height] = getVisualViewport();
      const widthValue = `${width}px`;
      const heightValue = `${height}px`;

      // scroll fires every frame: only a change may invalidate the styles of the whole document
      if (widthValue !== pinnedWidth) {
        root.style.setProperty(APP_VIEWPORT_WIDTH_VAR, widthValue);
        pinnedWidth = widthValue;
      }
      if (heightValue !== pinnedHeight) {
        root.style.setProperty(APP_VIEWPORT_HEIGHT_VAR, heightValue);
        pinnedHeight = heightValue;
      }
    }

    function onViewportChange() {
      if (frame === undefined) {
        frame = requestAnimationFrame(sync);
      }
    }

    sync();
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    // browsers that resize the viewport while scrolling without firing resize events
    window.addEventListener('scroll', onViewportChange, { passive: true });
    // the browser toolbar hiding, the keyboard, pinch zoom: the visual viewport changes, the document does not
    viewport?.addEventListener('resize', onViewportChange);
    viewport?.addEventListener('scroll', onViewportChange);

    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      window.removeEventListener('scroll', onViewportChange);
      viewport?.removeEventListener('resize', onViewportChange);
      viewport?.removeEventListener('scroll', onViewportChange);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
      root.style.removeProperty(APP_VIEWPORT_WIDTH_VAR);
      root.style.removeProperty(APP_VIEWPORT_HEIGHT_VAR);
    };
  }, [isMobile]);
}
