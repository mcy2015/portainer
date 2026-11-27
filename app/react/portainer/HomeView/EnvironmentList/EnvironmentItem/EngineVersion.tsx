import clsx from 'clsx';

import { DockerSnapshot } from '@/react/docker/snapshots/types';
import {
  Environment,
  PlatformType,
  KubernetesSnapshot,
  ContainerEngine,
} from '@/react/portainer/environments/types';
import { getPlatformType } from '@/react/portainer/environments/utils';
import { getDockerEnvironmentType } from '@/react/portainer/environments/utils/getDockerEnvironmentType';

export function EngineVersion({
  environment,
  className,
}: {
  environment: Environment;
  className?: string;
}) {
  const platform = getPlatformType(environment.Type);
  const isPodman = environment.ContainerEngine === ContainerEngine.Podman;

  switch (platform) {
    case PlatformType.Docker:
      return (
        <DockerEngineVersion
          snapshot={environment.Snapshots[0]}
          isPodman={isPodman}
          className={className}
        />
      );
    case PlatformType.Kubernetes:
      return (
        <KubernetesEngineVersion
          snapshot={environment.Kubernetes.Snapshots?.[0]}
          className={className}
        />
      );
    default:
      return null;
  }
}

function DockerEngineVersion({
  snapshot,
  isPodman,
  className,
}: {
  snapshot?: DockerSnapshot;
  isPodman?: boolean;
  className?: string;
}) {
  if (!snapshot) {
    return null;
  }
  const type = getDockerEnvironmentType(snapshot.Swarm, isPodman);

  return (
    <span className={clsx('small text-muted vertical-center', className)}>
      {type} {snapshot.DockerVersion}
    </span>
  );
}

function KubernetesEngineVersion({
  snapshot,
  className,
}: {
  snapshot?: KubernetesSnapshot;
  className?: string;
}) {
  if (!snapshot) {
    return null;
  }

  return (
    <span className={clsx('small text-muted vertical-center', className)}>
      Kubernetes {snapshot.KubernetesVersion}
    </span>
  );
}
