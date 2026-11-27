import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function HeaderStats({ children }: Props) {
  // wraps on phones: the header row itself wraps too (ResourceDetailHeader)
  return <div className="flex flex-wrap items-stretch gap-3">{children}</div>;
}
