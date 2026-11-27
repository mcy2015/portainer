import { act } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import { afterEach, beforeEach, expect, test } from 'vitest';

import { sidebarStore } from './sidebarStore';
import {
  APP_VIEWPORT_HEIGHT_VAR,
  APP_VIEWPORT_WIDTH_VAR,
  useAppViewport,
} from './useAppViewport';

const root = document.documentElement;
let width = 390;
let height = 844;

function stubViewport() {
  Object.defineProperties(root, {
    clientWidth: { configurable: true, get: () => width },
    clientHeight: { configurable: true, get: () => height },
  });
}

function pinned(property: string) {
  return root.style.getPropertyValue(property);
}

// the resize handler is throttled with requestAnimationFrame
async function flushFrame() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}

beforeEach(() => {
  stubViewport();
  sidebarStore.setState({ isMobile: true });
});

afterEach(() => {
  delete (root as { clientWidth?: number }).clientWidth;
  delete (root as { clientHeight?: number }).clientHeight;
  root.style.removeProperty(APP_VIEWPORT_WIDTH_VAR);
  root.style.removeProperty(APP_VIEWPORT_HEIGHT_VAR);
  sidebarStore.setState({ isMobile: false, isMobileOpen: false });
});

test('pins the viewport size variables to the document size in the mobile layout', () => {
  renderHook(() => useAppViewport());

  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('390px');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('844px');
});

test('does not touch the document on desktop', () => {
  sidebarStore.setState({ isMobile: false });
  renderHook(() => useAppViewport());

  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('');
});

test('follows resizes (rotation) and cleans up on unmount or when leaving the mobile layout', async () => {
  const { unmount } = renderHook(
    ({ isMobile }: { isMobile: boolean }) => {
      sidebarStore.setState({ isMobile });
      useAppViewport();
    },
    { initialProps: { isMobile: true } }
  );
  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('390px');

  width = 844;
  height = 390;
  window.dispatchEvent(new Event('resize'));
  await flushFrame();
  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('844px');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('390px');

  unmount();
  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('');
});
