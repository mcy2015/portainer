/**
 * Below this viewport width the app switches to the mobile layout: the sidebar becomes a
 * drawer and navigation is done from the bottom tab bar.
 *
 * Keep the CSS twins of this value in sync: `max-width: 991.98px` in Sidebar.module.css,
 * mobile-layout.css and StickyFooter.module.css.
 */
export const MOBILE_LAYOUT_MEDIA_QUERY = '(max-width: 991.98px)';

/** DOM id of the sidebar element, which acts as the navigation drawer on mobile. */
export const MOBILE_DRAWER_ID = 'mobile-navigation-drawer';

export function getIsMobileLayout(): boolean {
  // the Docker Desktop extension runs in a desktop iframe: keep the desktop layout
  if (window.ddExtension) {
    return false;
  }

  // jsdom (unit tests) has no matchMedia: fall back to the desktop layout instead of throwing
  if (typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia(MOBILE_LAYOUT_MEDIA_QUERY).matches;
}
