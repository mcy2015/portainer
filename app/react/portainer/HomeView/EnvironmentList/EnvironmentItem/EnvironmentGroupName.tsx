import { LayoutGrid } from 'lucide-react';
import clsx from 'clsx';

export function EnvironmentGroupName({
  groupName,
  className,
}: {
  groupName?: string;
  className?: string;
}) {
  return (
    <span className={clsx('small text-muted vertical-center', className)}>
      <LayoutGrid aria-hidden="true" className="icon icon-xs" /> Group:{' '}
      {groupName || 'Unassigned'}
    </span>
  );
}
