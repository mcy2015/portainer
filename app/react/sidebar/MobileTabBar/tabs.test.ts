import { expect, test } from 'vitest';

import {
  ContainerEngine,
  Environment,
  EnvironmentType,
} from '@/react/portainer/environments/types';

import {
  buildMobileTabs,
  getActiveTabId,
  isStateActive,
  MobileTab,
  MobileTabId,
} from './tabs';

function buildEnvironment(type: EnvironmentType) {
  return {
    Type: type,
    ContainerEngine: ContainerEngine.Docker,
    SecuritySettings: { allowStackManagementForRegularUsers: false },
  } as Environment;
}

function ids(tabs: MobileTab[]) {
  return tabs.map((tab) => tab.id);
}

const DOCKER = {
  environmentId: 1,
  environment: buildEnvironment(EnvironmentType.Docker),
};

test('without an environment there are only Home and More', () => {
  expect(ids(buildMobileTabs({}))).toEqual(['home', 'more']);
  expect(ids(buildMobileTabs({ environmentId: 1 }))).toEqual(['home', 'more']);
});

test('Docker: Home, Containers, More; Stacks only when allowed', () => {
  expect(ids(buildMobileTabs(DOCKER))).toEqual(['home', 'containers', 'more']);

  expect(ids(buildMobileTabs({ ...DOCKER, areStacksVisible: true }))).toEqual([
    'home',
    'containers',
    'stacks',
    'more',
  ]);
});

test('Docker swarm manager: adds Services and stays within five tabs', () => {
  const tabs = buildMobileTabs({
    ...DOCKER,
    areStacksVisible: true,
    isSwarmManager: true,
  });

  expect(ids(tabs)).toEqual([
    'home',
    'containers',
    'stacks',
    'services',
    'more',
  ]);
  expect(tabs).toHaveLength(5);
});

test('Podman uses the Docker tabs', () => {
  const tabs = buildMobileTabs({
    ...DOCKER,
    environment: {
      ...buildEnvironment(EnvironmentType.Docker),
      ContainerEngine: ContainerEngine.Podman,
    },
  });

  expect(ids(tabs)).toEqual(['home', 'containers', 'more']);
});

test('Kubernetes: Home, Apps, Config, More', () => {
  const tabs = buildMobileTabs({
    ...DOCKER,
    environment: buildEnvironment(EnvironmentType.KubernetesLocal),
  });

  expect(ids(tabs)).toEqual(['home', 'apps', 'config', 'more']);
  expect(
    tabs.find((tab) => tab.id === 'apps')?.pathOptions?.includePaths
  ).toEqual(['kubernetes.helm', 'kubernetes.helminstall']);
  expect(
    tabs.find((tab) => tab.id === 'config')?.pathOptions?.includePaths
  ).toEqual(['kubernetes.configmaps', 'kubernetes.secrets']);
});

test('Azure: Home, Instances, More', () => {
  expect(
    ids(
      buildMobileTabs({
        ...DOCKER,
        environment: buildEnvironment(EnvironmentType.Azure),
      })
    )
  ).toEqual(['home', 'instances', 'more']);
});

test('environment tabs target the current environment', () => {
  const tabs = buildMobileTabs({
    ...DOCKER,
    environmentId: 42,
    areStacksVisible: true,
  });

  expect(tabs.find((tab) => tab.id === 'containers')).toMatchObject({
    to: 'docker.containers',
    params: { endpointId: 42 },
  });
  expect(tabs.find((tab) => tab.id === 'home')).toMatchObject({
    to: 'portainer.home',
  });
  expect(tabs.find((tab) => tab.id === 'more')?.to).toBeUndefined();
});

test('isStateActive matches the state and its children, honoring ignore/include paths', () => {
  expect(isStateActive('docker.containers', 'docker.containers')).toBe(true);
  expect(
    isStateActive('docker.containers.container.logs', 'docker.containers')
  ).toBe(true);
  // a state whose name merely starts with the same letters is not a child
  expect(isStateActive('docker.containersomething', 'docker.containers')).toBe(
    false
  );
  expect(isStateActive('docker.stacks', 'docker.containers')).toBe(false);
  expect(
    isStateActive('kubernetes.helm', 'kubernetes.applications', {
      includePaths: ['kubernetes.helm'],
    })
  ).toBe(true);
  expect(
    isStateActive('portainer.home', 'portainer.home', {
      ignorePaths: ['portainer.home'],
    })
  ).toBe(false);
});

test('the active tab is the matching shortcut, otherwise More', () => {
  const tabs = buildMobileTabs({ ...DOCKER, areStacksVisible: true });
  function active(stateName: string): MobileTabId {
    return getActiveTabId(tabs, stateName);
  }

  expect(active('portainer.home')).toBe('home');
  expect(active('docker.containers')).toBe('containers');
  expect(active('docker.containers.container.logs')).toBe('containers');
  expect(active('docker.stacks')).toBe('stacks');
  // pages that only exist in the drawer highlight the tab that opens it
  expect(active('docker.images')).toBe('more');
  expect(active('portainer.settings')).toBe('more');
});

test('ConfigMap and Secret pages are part of the Config tab', () => {
  const tabs = buildMobileTabs({
    ...DOCKER,
    environment: buildEnvironment(EnvironmentType.KubernetesLocal),
  });

  expect(getActiveTabId(tabs, 'kubernetes.configmaps.configmap')).toBe(
    'config'
  );
  expect(getActiveTabId(tabs, 'kubernetes.secrets.new')).toBe('config');
});

test('with only Home and More, every other page highlights More', () => {
  const tabs = buildMobileTabs({});

  expect(getActiveTabId(tabs, 'portainer.home')).toBe('home');
  expect(getActiveTabId(tabs, 'docker.containers')).toBe('more');
});
