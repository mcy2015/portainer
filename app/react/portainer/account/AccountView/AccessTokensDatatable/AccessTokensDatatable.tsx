import { Key } from 'lucide-react';

import { Datatable } from '@@/datatables';
import { withMeta } from '@@/datatables/extend-options/withMeta';
import { createPersistedStore } from '@@/datatables/types';
import { useTableState } from '@@/datatables/useTableState';

import { useAccessTokens } from '../../access-tokens/queries/useAccessTokens';

import { columns } from './columns';
import { TableActions } from './TableActions';

const tableKey = 'access-tokens';
const store = createPersistedStore(tableKey);

export function AccessTokensDatatable() {
  const query = useAccessTokens();
  const tableState = useTableState(store, tableKey);

  return (
    <Datatable
      columns={columns}
      extendTableOptions={withMeta({
        // phones: description and creation date
        mobile: { title: 'description', hidden: ['prefix', 'lastUsed'] },
      })}
      isLoading={query.isLoading}
      dataset={query.data || []}
      settingsManager={tableState}
      title="Access tokens"
      titleIcon={Key}
      renderTableActions={(selectedItems) => (
        <TableActions selectedItems={selectedItems} />
      )}
      data-cy="access-tokens-datatable"
    />
  );
}
