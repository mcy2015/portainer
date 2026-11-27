import { useMemo } from 'react';
import { RawParams } from '@uirouter/react';
import {
  Box,
  Home,
  Layers,
  Lock,
  Menu,
  Shuffle,
  LucideIcon,
} from 'lucide-react';

import { useInfo } from '@/react/docker/proxy/queries/useInfo';
import {
  Environment,
  EnvironmentId,
  PlatformType,
} from '@/react/portainer/environments/types';
import { useEnvironment } from '@/react/portainer/environments/queries/useEnvironment';
import { getPlatformType } from '@/react/portainer/environments/utils';
import { useIsEnvironmentAdmin } from '@/react/hooks/useUser';

import { PathOptions } from '../SidebarItem/useSidebarSrefActive';

export type MobileTabId =
  | 'home'
  | 'containers'
  | 'stacks'
  | 'services'
  | 'apps'
  | 'config'
  | 'instances'
  | 'more';

export interface MobileTab {
  id: MobileTabId;
  label: string;
  icon: LucideIcon;
  /** Target state. Absent for the `more` tab, which opens the drawer instead of navigating. */
  to?: string;
  params?: Record<string, unknown>;
  pathOptions?: PathOptions;
}

interface BuildTabsContext {
  /** Route param, present on every environment page. */
  environmentId?: EnvironmentId;
  environment?: Environment;
  areStacksVisible?: boolean;
  isSwarmManager?: boolean;
}

const homeTab: MobileTab = {
  id: 'home',
  label: 'Home',
  icon: Home,
  to: 'portainer.home',
};

const moreTab: MobileTab = {
  id: 'more',
  label: 'More',
  icon: Menu,
};

/**
 * Tabs for the bottom bar: Home, the shortcuts of the current environment, then More.
 * At most five tabs; everything else stays reachable through the drawer.
 */
export function buildMobileTabs({
  environmentId,
  environment,
  areStacksVisible = false,
  isSwarmManager = false,
}: BuildTabsContext): MobileTab[] {
  const tabs: MobileTab[] = [homeTab];

  if (environmentId && environment) {
    const params = { endpointId: environmentId };

    switch (getPlatformType(environment.Type, environment.ContainerEngine)) {
      case PlatformType.Docker:
      case PlatformType.Podman:
        tabs.push({
          id: 'containers',
          label: 'Containers',
          icon: Box,
          to: 'docker.containers',
          params,
        });
        if (areStacksVisible) {
          tabs.push({
            id: 'stacks',
            label: 'Stacks',
            icon: Layers,
            to: 'docker.stacks',
            params,
          });
        }
        if (isSwarmManager) {
          tabs.push({
            id: 'services',
            label: 'Services',
            icon: Shuffle,
            to: 'docker.services',
            params,
          });
        }
        break;
      case PlatformType.Kubernetes:
        tabs.push(
          {
            id: 'apps',
            label: 'Apps',
            icon: Box,
            to: 'kubernetes.applications',
            params,
            pathOptions: {
              includePaths: ['kubernetes.helm', 'kubernetes.helminstall'],
            },
          },
          {
            id: 'config',
            label: 'Config',
            icon: Lock,
            to: 'kubernetes.configurations',
            params,
            // ConfigMap / Secret detail and creation pages are reached from the Config list
            pathOptions: {
              includePaths: ['kubernetes.configmaps', 'kubernetes.secrets'],
            },
          }
        );
        break;
      case PlatformType.Azure:
        tabs.push({
          id: 'instances',
          label: 'Instances',
          icon: Box,
          to: 'azure.containerinstances',
          params,
        });
        break;
    }
  }

  tabs.push(moreTab);

  return tabs;
}

/** Same semantics as the sidebar highlighting: state (or a child state), unless ignored / included. */
export function isStateActive(
  stateName: string,
  to: string,
  { ignorePaths = [], includePaths = [] }: PathOptions = {}
) {
  if (ignorePaths.some((path) => stateName.includes(path))) {
    return false;
  }

  return (
    stateName === to ||
    stateName.startsWith(`${to}.`) ||
    includePaths.some((path) => stateName.includes(path))
  );
}

/** The highlighted tab: the one matching the current state, or `more` when the page is only in the drawer. */
export function getActiveTabId(tabs: MobileTab[], stateName: string) {
  const activeTab = tabs.find(
    (tab) => tab.to && isStateActive(stateName, tab.to, tab.pathOptions)
  );
  return activeTab?.id ?? 'more';
}

/**
 * Tabs for the current route.
 *
 * The environment context is taken from the `endpointId` route param on purpose: the
 * current-environment store keeps the last environment after going back to the home page,
 * which would wrongly show environment shortcuts there.
 */
export function useMobileTabs(params: RawParams): MobileTab[] {
  const environmentId = parseEnvironmentId(params.endpointId);
  const { data: environment } = useEnvironment(environmentId);
  const { authorized: isEnvironmentAdmin } = useIsEnvironmentAdmin({
    adminOnlyCE: true,
  });
  const platform =
    environment &&
    getPlatformType(environment.Type, environment.ContainerEngine);
  const isDockerLike =
    platform === PlatformType.Docker || platform === PlatformType.Podman;
  // only Docker hosts answer /info: no failed requests on Kubernetes and Azure pages
  const isSwarmManager = useInfo(environmentId, {
    enabled: isDockerLike,
    select: (info) => !!info.Swarm?.NodeID && info.Swarm.ControlAvailable,
  }).data;

  const areStacksVisible =
    !!environment &&
    (isEnvironmentAdmin ||
      !!environment.SecuritySettings.allowStackManagementForRegularUsers);

  return useMemo(
    () =>
      buildMobileTabs({
        environmentId,
        environment,
        areStacksVisible,
        isSwarmManager,
      }),
    [environmentId, environment, areStacksVisible, isSwarmManager]
  );
}

function parseEnvironmentId(value: unknown): EnvironmentId | undefined {
  const environmentId = parseInt(String(value), 10);
  return Number.isNaN(environmentId) ? undefined : environmentId;
}
