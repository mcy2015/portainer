import { act } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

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

// jsdom has no Visual Viewport API: a plain EventTarget with the measured properties
function stubVisualViewport() {
  const viewport = Object.assign(new EventTarget(), {
    width: 390,
    height: 400,
    offsetLeft: 0,
    offsetTop: 300,
  });
  Object.defineProperty(window, 'visualViewport', {
    configurable: true,
    value: viewport,
  });
  return viewport;
}

function pinned(property: string) {
  return root.style.getPropertyValue(property);
}

// the handlers are throttled with requestAnimationFrame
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
  delete (window as { visualViewport?: unknown }).visualViewport;
  root.style.removeProperty(APP_VIEWPORT_WIDTH_VAR);
  root.style.removeProperty(APP_VIEWPORT_HEIGHT_VAR);
  sidebarStore.setState({ isMobile: false, isMobileOpen: false });
});

test('pins the viewport size variables to the document size in the mobile layout', () => {
  renderHook(() => useAppViewport());

  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('390px');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('844px');
});

test('pins the far edge of the visual viewport when the browser has it', () => {
  const viewport = stubVisualViewport();
  viewport.offsetLeft = 20;

  renderHook(() => useAppViewport());

  // the document size (844) is the toolbar-shown height: the visible area ends lower when the toolbar hides
  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('410px');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('700px');
});

test('follows the visual viewport (toolbar, keyboard, zoom) and the window, without rewriting unchanged values', async () => {
  const viewport = stubVisualViewport();
  const setProperty = vi.spyOn(root.style, 'setProperty');
  const { unmount } = renderHook(() => useAppViewport());
  expect(setProperty).toHaveBeenCalledTimes(2);

  // scrolling a page whose viewport does not change must not invalidate the document styles
  window.dispatchEvent(new Event('scroll'));
  await flushFrame();
  expect(setProperty).toHaveBeenCalledTimes(2);

  viewport.height = 844;
  viewport.offsetTop = 0;
  viewport.dispatchEvent(new Event('resize'));
  await flushFrame();
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('844px');
  expect(setProperty).toHaveBeenCalledTimes(3);

  height = 390;
  window.dispatchEvent(new Event('resize'));
  await flushFrame();
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('844px');

  unmount();
  expect(pinned(APP_VIEWPORT_WIDTH_VAR)).toBe('');
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('');
  viewport.dispatchEvent(new Event('resize'));
  await flushFrame();
  expect(pinned(APP_VIEWPORT_HEIGHT_VAR)).toBe('');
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
