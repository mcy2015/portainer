import clsx from 'clsx';

import type { Environment } from '@/react/portainer/environments/types';
import { isEdgeEnvironment } from '@/react/portainer/environments/utils';

export function EnvironmentURL({
  environment,
  className,
}: {
  environment: Environment;
  className?: string;
}) {
  if (isEdgeEnvironment(environment.Type)) {
    return null;
  }

  return (
    <span className={clsx('small text-muted vertical-center', className)}>
      {environment.URL}
    </span>
  );
}
