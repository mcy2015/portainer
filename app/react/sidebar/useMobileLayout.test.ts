import { act } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { sidebarStore } from './sidebarStore';
import { useSyncMobileLayout } from './useMobileLayout';

type Listener = (event: { matches: boolean }) => void;

function mockMatchMedia(matches: boolean) {
  const listeners: Listener[] = [];

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: Listener) =>
        listeners.push(listener),
      removeEventListener: (_type: string, listener: Listener) => {
        const index = listeners.indexOf(listener);
        if (index !== -1) {
          listeners.splice(index, 1);
        }
      },
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  return {
    emit(nextMatches: boolean) {
      listeners.forEach((listener) => listener({ matches: nextMatches }));
    },
  };
}

beforeEach(() => {
  sidebarStore.setState({ isMobile: false, isMobileOpen: false });
});

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
  sidebarStore.setState({ isMobile: false, isMobileOpen: false });
});

test('follows the media query', () => {
  const media = mockMatchMedia(false);
  renderHook(() => useSyncMobileLayout());

  expect(sidebarStore.getState().isMobile).toBe(false);

  act(() => media.emit(true));
  expect(sidebarStore.getState().isMobile).toBe(true);

  act(() => media.emit(false));
  expect(sidebarStore.getState().isMobile).toBe(false);
});

test('closes the drawer when the viewport outgrows the mobile layout', () => {
  const media = mockMatchMedia(true);
  renderHook(() => useSyncMobileLayout());
  act(() => sidebarStore.getState().setMobileOpen(true));
  expect(sidebarStore.getState().isMobileOpen).toBe(true);

  act(() => media.emit(false));

  expect(sidebarStore.getState().isMobile).toBe(false);
  expect(sidebarStore.getState().isMobileOpen).toBe(false);
});

test('keeps the desktop preference untouched by the mobile layout', () => {
  const media = mockMatchMedia(false);
  renderHook(() => useSyncMobileLayout());
  act(() => sidebarStore.getState().setOpen(true));
  const initialIsOpen = sidebarStore.getState().isOpen;

  act(() => media.emit(true));
  act(() => sidebarStore.getState().setMobileOpen(true));
  act(() => media.emit(false));

  expect(sidebarStore.getState().isOpen).toBe(initialIsOpen);
});

test('stops listening on unmount', () => {
  const media = mockMatchMedia(false);
  const { unmount } = renderHook(() => useSyncMobileLayout());

  unmount();
  act(() => media.emit(true));

  expect(sidebarStore.getState().isMobile).toBe(false);
});

test('does nothing without matchMedia', () => {
  renderHook(() => useSyncMobileLayout());

  expect(sidebarStore.getState().isMobile).toBe(false);
});
