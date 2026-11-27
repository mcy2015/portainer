import clsx from 'clsx';
import {
  BarChart,
  FileText,
  Info,
  MoreVertical,
  Paperclip,
  Terminal,
} from 'lucide-react';
import { ComponentType } from 'react';
import { Menu, MenuButton, MenuItems, MenuPopover } from '@reach/menu-button';
import { Position } from '@reach/popover';

import { ContainerStatus } from '@/react/docker/containers/types';
import { Authorized } from '@/react/hooks/useUser';

import { Icon } from '@@/Icon';
import { Link } from '@@/Link';
import { MenuButtonLink } from '@@/buttons/MenuButton';
import { ButtonWithRef } from '@@/buttons/Button';

import styles from './ContainerQuickActions.module.css';

const MENU_WIDTH = 224;

// opens below the button with the right edges aligned, so the menu stays on a phone screen
// (the popover is portalled by reach; its width is not known when it is first positioned)
function positionMenu(...args: Parameters<Position>): ReturnType<Position> {
  const [targetRect] = args;
  return {
    left: Math.max(
      8,
      (targetRect?.right ?? MENU_WIDTH) - MENU_WIDTH + window.scrollX
    ),
    top: (targetRect?.bottom ?? 0) + window.scrollY,
  };
}

export interface QuickActionsState {
  showQuickActionAttach: boolean;
  showQuickActionExec: boolean;
  showQuickActionInspect: boolean;
  showQuickActionLogs: boolean;
  showQuickActionStats: boolean;
}

interface Action {
  key: string;
  show: boolean;
  authorizations: string;
  to: string;
  title: string;
  icon: ComponentType<unknown>;
}

export function ContainerQuickActions({
  status,
  containerId,
  nodeName,
  state,
}: {
  containerId: string;
  nodeName: string;
  status: ContainerStatus;
  state: QuickActionsState;
}) {
  const isActive =
    !!status &&
    [
      ContainerStatus.Starting,
      ContainerStatus.Running,
      ContainerStatus.Healthy,
      ContainerStatus.Unhealthy,
    ].includes(status);

  const params = { id: containerId, nodeName };

  const actions: Action[] = [
    {
      key: 'logs',
      show: state.showQuickActionLogs,
      authorizations: 'DockerContainerLogs',
      to: 'docker.containers.container.logs',
      title: 'Logs',
      icon: FileText,
    },
    {
      key: 'inspect',
      show: state.showQuickActionInspect,
      authorizations: 'DockerContainerInspect',
      to: 'docker.containers.container.inspect',
      title: 'Inspect',
      icon: Info,
    },
    {
      key: 'stats',
      show: state.showQuickActionStats && isActive,
      authorizations: 'DockerContainerStats',
      to: 'docker.containers.container.stats',
      title: 'Stats',
      icon: BarChart,
    },
    {
      key: 'exec',
      show: state.showQuickActionExec && isActive,
      authorizations: 'DockerExecStart',
      to: 'docker.containers.container.exec',
      title: 'Exec Console',
      icon: Terminal,
    },
    {
      key: 'attach',
      show: state.showQuickActionAttach && isActive,
      authorizations: 'DockerContainerAttach',
      to: 'docker.containers.container.attach',
      title: 'Attach Console',
      icon: Paperclip,
    },
  ].filter((action) => action.show);

  return (
    <div className={clsx('space-x-1', styles.root)}>
      {/* desktop: the icons inline (the wrapper keeps the icon spacing, it generates no box);
          phones: the same actions behind one menu, so the pinned actions column stays narrow */}
      <div className="space-x-1 max-md:hidden md:contents">
        {actions.map((action) => (
          <Authorized key={action.key} authorizations={action.authorizations}>
            <Link
              to={action.to}
              params={params}
              title={action.title}
              data-cy={`container-${action.key}-${containerId}`}
            >
              <Icon icon={action.icon} className="space-right" />
            </Link>
          </Authorized>
        ))}
      </div>
      {/* Bootstrap's .hidden is !important: the phone variant needs !important as well */}
      <div className="hidden max-md:!block">
        <Menu>
          <MenuButton
            as={ButtonWithRef}
            color="none"
            icon={MoreVertical}
            className="!p-0"
            aria-label="Quick actions"
            data-cy={`container-quick-actions-${containerId}`}
          >
            <span className="sr-only">Quick actions</span>
          </MenuButton>
          <MenuPopover position={positionMenu}>
            <MenuItems className="dropdown-menu mt-3 w-56 rounded-lg !border !border-solid border-gray-6 bg-white p-1 shadow-[0_6px_12px_rgba(0,0,0,0.18)] th-highcontrast:border-gray-2 th-highcontrast:bg-black th-dark:border-gray-warm-8 th-dark:bg-black">
              {actions.map((action) => (
                <Authorized
                  key={action.key}
                  authorizations={action.authorizations}
                >
                  <MenuButtonLink
                    to={action.to}
                    params={params}
                    label={action.title}
                    data-cy={`container-${action.key}-menu-${containerId}`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon icon={action.icon} />
                      {action.title}
                    </span>
                  </MenuButtonLink>
                </Authorized>
              ))}
            </MenuItems>
          </MenuPopover>
        </Menu>
      </div>
    </div>
  );
}
