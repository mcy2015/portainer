import _ from 'lodash';
import { useMemo } from 'react';

import { createOwnershipColumn } from '@/react/docker/components/datatable/createOwnershipColumn';
import { ContainerListViewModel } from '@/react/docker/containers/types';

import { MobileTableLayout } from '@@/datatables/mobile-columns';

import { created } from './created';
import { host } from './host';
import { image } from './image';
import { ip } from './ip';
import { name } from './name';
import { ports } from './ports';
import { quickActions } from './quick-actions';
import { stack } from './stack';
import { state } from './state';
import { gpus } from './gpus';

/**
 * Phones: name is the pinned title column and the quick actions the pinned actions column;
 * everything else is hidden so a row fits the screen. Shared by the container list and the
 * containers table of a stack.
 */
export const mobileLayout: MobileTableLayout = {
  title: 'name',
  actions: 'actions',
  hidden: [
    'stack',
    'image',
    'created',
    'ip',
    'host',
    'gpus',
    'ports',
    'ownership',
  ],
};

export function useColumns(
  isHostColumnVisible: boolean,
  isGPUsColumnVisible: boolean | undefined
) {
  return useMemo(
    () =>
      _.compact([
        name,
        state,
        quickActions,
        stack,
        image,
        created,
        ip,
        isHostColumnVisible && host,
        isGPUsColumnVisible && gpus,
        ports,
        createOwnershipColumn<ContainerListViewModel>(),
      ]),
    [isHostColumnVisible, isGPUsColumnVisible]
  );
}
