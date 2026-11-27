import { renderHook } from '@testing-library/react-hooks';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import {
  MOBILE_DRAWER_CLASS,
  MOBILE_TABBAR_CLASS,
  useDrawerFocus,
  useMobileDrawerEffects,
  useTabbarPresentClass,
} from './useMobileDrawer';

const root = document.documentElement;

function createElement(key: string) {
  const element = document.createElement(key === 'close' ? 'button' : 'div');
  element.setAttribute(
    'data-cy',
    key === 'close' ? 'irrelevant' : 'mobile-tab-more'
  );
  element.focus = vi.fn();
  document.body.appendChild(element);
  return element;
}

beforeEach(() => {
  root.classList.remove(MOBILE_DRAWER_CLASS, MOBILE_TABBAR_CLASS);
});

afterEach(() => {
  root.classList.remove(MOBILE_DRAWER_CLASS, MOBILE_TABBAR_CLASS);
  document.body.innerHTML = '';
});

test('locks the page (on <html>) while the drawer is open and unlocks when it closes', () => {
  const onClose = vi.fn();
  const { rerender } = renderHook(
    ({ isOpen }: { isOpen: boolean }) =>
      useMobileDrawerEffects(isOpen, onClose),
    { initialProps: { isOpen: false } }
  );

  expect(root.classList.contains(MOBILE_DRAWER_CLASS)).toBe(false);

  rerender({ isOpen: true });
  expect(root.classList.contains(MOBILE_DRAWER_CLASS)).toBe(true);
  expect(document.body.classList.contains(MOBILE_DRAWER_CLASS)).toBe(false);

  rerender({ isOpen: false });
  expect(root.classList.contains(MOBILE_DRAWER_CLASS)).toBe(false);
});

test('Escape closes the drawer, other keys do not', () => {
  const onClose = vi.fn();
  renderHook(() => useMobileDrawerEffects(true, onClose));

  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  expect(onClose).not.toHaveBeenCalled();

  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('does not listen for Escape once closed', () => {
  const onClose = vi.fn();
  const { rerender } = renderHook(
    ({ isOpen }: { isOpen: boolean }) =>
      useMobileDrawerEffects(isOpen, onClose),
    { initialProps: { isOpen: true } }
  );

  rerender({ isOpen: false });
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

  expect(onClose).not.toHaveBeenCalled();
});

test('opening focuses the close button, closing returns focus to the More tab', () => {
  const closeButton = createElement('close');
  const moreTab = createElement('more');
  const { ref } = { ref: { current: closeButton as HTMLElement | null } };
  const { rerender } = renderHook(
    ({ isDrawerOpen }: { isDrawerOpen: boolean }) =>
      useDrawerFocus({ isMobile: true, isDrawerOpen, closeButtonRef: ref }),
    { initialProps: { isDrawerOpen: false } }
  );

  expect(closeButton.focus).not.toHaveBeenCalled();

  rerender({ isDrawerOpen: true });
  expect(closeButton.focus).toHaveBeenCalledTimes(1);
  expect(
    (closeButton.focus as ReturnType<typeof vi.fn>).mock.calls[0][0]
  ).toEqual({ preventScroll: true });

  rerender({ isDrawerOpen: false });
  expect(moreTab.focus).toHaveBeenCalledTimes(1);
});

test('leaving the mobile layout forgets the drawer was open (no stray focus on return)', () => {
  const closeButton = createElement('close');
  const moreTab = createElement('more');
  const ref = { current: closeButton as HTMLElement | null };
  const { rerender } = renderHook(
    ({
      isMobile,
      isDrawerOpen,
    }: {
      isMobile: boolean;
      isDrawerOpen: boolean;
    }) => useDrawerFocus({ isMobile, isDrawerOpen, closeButtonRef: ref }),
    { initialProps: { isMobile: true, isDrawerOpen: true } }
  );
  expect(closeButton.focus).toHaveBeenCalledTimes(1);

  // tablet rotated to desktop while the drawer was open
  rerender({ isMobile: false, isDrawerOpen: true });
  rerender({ isMobile: false, isDrawerOpen: false });
  rerender({ isMobile: true, isDrawerOpen: false });

  expect(moreTab.focus).not.toHaveBeenCalled();
});

test('marks <html> while the tab bar is mounted', () => {
  const { unmount } = renderHook(() => useTabbarPresentClass());

  expect(root.classList.contains(MOBILE_TABBAR_CLASS)).toBe(true);

  unmount();
  expect(root.classList.contains(MOBILE_TABBAR_CLASS)).toBe(false);
});
