import { Cell, ColumnMeta, flexRender } from '@tanstack/react-table';
import clsx from 'clsx';

import { DefaultType } from './types';
import { getMobileRoles, getPinLeft } from './mobile-columns';

interface Props<D extends DefaultType = DefaultType> {
  cells: Cell<D, unknown>[];
  className?: string;
  onClick?: () => void;
  'aria-selected'?: boolean;
}

export function TableRow<D extends DefaultType = DefaultType>({
  cells,
  className,
  onClick,
  'aria-selected': ariaSelected,
}: Props<D>) {
  // phones pin the checkbox / title / actions columns (datatable.css): each cell says which
  // it is and the row carries the left offset of the title column
  const mobileRoles = getMobileRoles(cells);

  return (
    <tr
      className={clsx(className, { 'cursor-pointer': !!onClick })}
      onClick={onClick}
      aria-selected={ariaSelected}
      style={getPinLeft(cells)}
    >
      {cells.map((cell, index) => {
        const mobileRole = mobileRoles[index];
        const { className, width } = parseMeta(cell.column.columnDef.meta);
        return (
          <td
            key={cell.id}
            className={className}
            style={{ width }}
            data-mobile-role={mobileRole === 'other' ? undefined : mobileRole}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        );
      })}
    </tr>
  );
}

function parseMeta<D extends DefaultType = DefaultType>(
  meta: ColumnMeta<D, unknown> | undefined
) {
  const className =
    !!meta && 'className' in meta && typeof meta.className === 'string'
      ? meta.className
      : '';
  const width =
    !!meta && 'width' in meta && typeof meta.width === 'string'
      ? meta.width
      : undefined;
  return { className, width };
}
