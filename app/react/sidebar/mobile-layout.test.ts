import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { getIsMobileLayout, MOBILE_LAYOUT_MEDIA_QUERY } from './mobile-layout';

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
  delete window.ddExtension;
  delete (window as { matchMedia?: unknown }).matchMedia;
});

afterEach(() => {
  delete window.ddExtension;
  delete (window as { matchMedia?: unknown }).matchMedia;
});

test('uses the same threshold as the sidebar (992px)', () => {
  expect(MOBILE_LAYOUT_MEDIA_QUERY).toBe('(max-width: 991.98px)');
});

test('is mobile when the media query matches', () => {
  mockMatchMedia(true);

  expect(getIsMobileLayout()).toBe(true);
});

test('is desktop when the media query does not match', () => {
  mockMatchMedia(false);

  expect(getIsMobileLayout()).toBe(false);
});

test('falls back to desktop when matchMedia is unavailable (jsdom)', () => {
  expect(typeof window.matchMedia).toBe('undefined');

  expect(getIsMobileLayout()).toBe(false);
});

test('never uses the mobile layout in the Docker Desktop extension', () => {
  window.ddExtension = true;
  mockMatchMedia(true);

  expect(getIsMobileLayout()).toBe(false);
});
