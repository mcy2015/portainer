import { Network } from 'lucide-react';

import { TableContainer, TableTitle } from '@@/datatables';
import { DetailsTable } from '@@/DetailsTable';

import { NetworkOptions } from '../types';

type Props = {
  options: NetworkOptions;
};

export function NetworkOptionsTable({ options }: Props) {
  const networkEntries = Object.entries(options);

  if (networkEntries.length === 0) {
    return null;
  }

  return (
    <TableContainer>
      <TableTitle label="Network options" icon={Network} />
      {/* long option names: scroll the table on phones instead of widening the page */}
      <div className="max-md:overflow-x-auto">
        <DetailsTable dataCy="networkDetails-networkOptionsTable">
          {networkEntries.map(([key, value]) => (
            <DetailsTable.Row key={key} label={key}>
              {value}
            </DetailsTable.Row>
          ))}
        </DetailsTable>
      </div>
    </TableContainer>
  );
}
