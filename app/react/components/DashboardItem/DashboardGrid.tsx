import { PropsWithChildren } from 'react';

export function DashboardGrid({ children }: PropsWithChildren<unknown>) {
  // phones: every row as tall as the tallest one, so all cards are the same height
  return (
    <div className="grid grid-cols-2 gap-3 max-md:auto-rows-fr">{children}</div>
  );
}
