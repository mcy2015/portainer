import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { withTestRouter } from '@/react/test-utils/withRouter';

import { buildMobileTabs } from './tabs';
import { MobileTabBarView, ViewProps } from './MobileTabBar';

// a fresh router per render: withTestRouter starts the router it creates, once
function renderTabBar(initial: ViewProps) {
  const WrappedTabBar = withTestRouter(MobileTabBarView);
  const result = render(<WrappedTabBar {...initial} />);

  return {
    result,
    rerender(next: ViewProps) {
      return result.rerender(<WrappedTabBar {...next} />);
    },
  };
}

test('renders one link per navigation tab and a button for More', async () => {
  const onOpenDrawer = vi.fn();
  const tabs = buildMobileTabs({});

  renderTabBar({ tabs, activeId: 'home', isDrawerOpen: false, onOpenDrawer });

  expect(screen.getByTestId('mobile-tab-home').tagName).toBe('A');
  expect(screen.getByTestId('mobile-tab-more').tagName).toBe('BUTTON');
  expect(screen.getByText('Home')).toBeVisible();
  expect(screen.getByText('More')).toBeVisible();
});

test('marks the active tab with aria-current', () => {
  const tabs = buildMobileTabs({});
  const { rerender } = renderTabBar({
    tabs,
    activeId: 'home',
    isDrawerOpen: false,
    onOpenDrawer: vi.fn(),
  });

  expect(screen.getByTestId('mobile-tab-home')).toHaveAttribute(
    'aria-current',
    'page'
  );
  expect(screen.getByTestId('mobile-tab-more')).not.toHaveAttribute(
    'aria-current'
  );

  rerender({
    tabs,
    activeId: 'more',
    isDrawerOpen: false,
    onOpenDrawer: vi.fn(),
  });

  expect(screen.getByTestId('mobile-tab-home')).not.toHaveAttribute(
    'aria-current'
  );
});

test('More opens the drawer and reflects whether it is open', async () => {
  const user = userEvent.setup();
  const onOpenDrawer = vi.fn();
  const tabs = buildMobileTabs({});
  const { rerender } = renderTabBar({
    tabs,
    activeId: 'more',
    isDrawerOpen: false,
    onOpenDrawer,
  });

  const more = screen.getByTestId('mobile-tab-more');
  expect(more).toHaveAttribute('aria-haspopup', 'dialog');
  expect(more).toHaveAttribute('aria-expanded', 'false');

  await user.click(more);
  expect(onOpenDrawer).toHaveBeenCalledTimes(1);

  rerender({ tabs, activeId: 'more', isDrawerOpen: true, onOpenDrawer });
  expect(screen.getByTestId('mobile-tab-more')).toHaveAttribute(
    'aria-expanded',
    'true'
  );
});
