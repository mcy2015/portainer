import create from 'zustand';

import {
  get as getFromStorage,
  set as setToStorage,
} from '@/react/hooks/useLocalStorage';

import { getIsMobileLayout } from './mobile-layout';

const storageKey = 'toolbar_toggle';

function getInitialIsOpen() {
  if (window.ddExtension) return false;
  return getFromStorage<boolean>(storageKey, true);
}

interface SidebarStore {
  /** Desktop layout only: whether the sidebar is expanded. Persisted. */
  isOpen: boolean;
  /** Whether the viewport is in the mobile layout (see mobile-layout.ts). */
  isMobile: boolean;
  /** Mobile layout only: whether the sidebar drawer is open. Never persisted. */
  isMobileOpen: boolean;
  toggle: () => void;
  setOpen: (value: boolean) => void;
  setMobile: (value: boolean) => void;
  setMobileOpen: (value: boolean) => void;
}

export const sidebarStore = create<SidebarStore>()((set, get) => ({
  isOpen: getInitialIsOpen(),
  isMobile: getIsMobileLayout(),
  isMobileOpen: false,
  toggle: () => {
    const newIsOpen = !get().isOpen;
    setToStorage(storageKey, newIsOpen);
    set({ isOpen: newIsOpen });
  },
  setOpen: (value) => {
    set({ isOpen: value });
  },
  setMobile: (value) => {
    const store = get();
    if (store.isMobile === value) return;
    // outgrowing the mobile layout always puts the drawer away
    set({ isMobile: value, isMobileOpen: value ? store.isMobileOpen : false });
  },
  setMobileOpen: (value) => {
    if (get().isMobileOpen !== value) {
      set({ isMobileOpen: value });
    }
  },
}));

/**
 * The sidebar renders in its expanded form (labels visible, no hover menus) when this is
 * true: on desktop from the persisted preference, on mobile always - the drawer keeps its
 * content while it slides out, instead of collapsing to icons first.
 */
export function selectIsSidebarExpanded(state: SidebarStore) {
  return state.isMobile || state.isOpen;
}

/**
 * Whether the sidebar takes part in the page layout: docked on desktop when expanded,
 * on mobile only while the drawer is open (drives `#page-wrapper.open` for AngularJS).
 */
export function selectIsSidebarDocked(state: SidebarStore) {
  return state.isMobile ? state.isMobileOpen : state.isOpen;
}
