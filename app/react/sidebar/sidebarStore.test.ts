import { beforeEach, expect, test } from 'vitest';

import {
  selectIsSidebarDocked,
  selectIsSidebarExpanded,
  sidebarStore,
} from './sidebarStore';

const { setState, getState } = sidebarStore;

const STORAGE_KEY = 'portainer.toolbar_toggle';

beforeEach(() => {
  localStorage.clear();
  setState({ isOpen: true, isMobile: false, isMobileOpen: false });
});

test('on desktop the sidebar follows the persisted preference', () => {
  setState({ isOpen: true });
  expect(selectIsSidebarExpanded(getState())).toBe(true);
  expect(selectIsSidebarDocked(getState())).toBe(true);

  setState({ isOpen: false });
  expect(selectIsSidebarExpanded(getState())).toBe(false);
  expect(selectIsSidebarDocked(getState())).toBe(false);
});

test('on mobile the sidebar always renders expanded (the drawer keeps its content while sliding out)', () => {
  setState({ isMobile: true, isOpen: false, isMobileOpen: false });
  expect(selectIsSidebarExpanded(getState())).toBe(true);
  expect(selectIsSidebarDocked(getState())).toBe(false);

  setState({ isMobileOpen: true });
  expect(selectIsSidebarExpanded(getState())).toBe(true);
  expect(selectIsSidebarDocked(getState())).toBe(true);
});

test('toggle flips the desktop preference and leaves the mobile state alone', () => {
  setState({ isMobile: true, isOpen: false, isMobileOpen: false });
  getState().toggle();

  expect(getState().isOpen).toBe(true);
  expect(getState().isMobileOpen).toBe(false);
  expect(localStorage.getItem(STORAGE_KEY)).toBe('true');
});

test('the drawer state is never persisted', () => {
  setState({ isMobile: true, isMobileOpen: false });
  getState().setMobileOpen(true);

  expect(getState().isMobileOpen).toBe(true);
  expect(Object.keys(localStorage)).toEqual([]);
});

test('leaving the mobile layout closes the drawer and keeps the desktop preference', () => {
  setState({ isMobile: true, isOpen: false, isMobileOpen: true });
  getState().setMobile(false);

  expect(getState()).toMatchObject({
    isMobile: false,
    isMobileOpen: false,
    isOpen: false,
  });
});

test('setMobile / setMobileOpen skip no-op updates', () => {
  let notifications = 0;
  const unsubscribe = sidebarStore.subscribe(() => {
    notifications += 1;
  });

  getState().setMobile(false);
  getState().setMobileOpen(false);
  expect(notifications).toBe(0);

  getState().setMobileOpen(true);
  expect(notifications).toBe(1);

  unsubscribe();
});
