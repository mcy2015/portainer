import { CSSProperties } from 'react';
import { ColumnDef } from '@tanstack/react-table';

import { DefaultType } from './types';

/**
 * How a column is pinned when the table scrolls horizontally on phones (see the phone block of
 * datatable.css): the checkbox / expand columns and the title column stay on the left, the
 * actions column stays on the right, every other column scrolls.
 */
export type MobileColumnRole =
  | 'select'
  | 'title'
  | 'actions'
  | 'other'
  | 'hidden';

/**
 * Phone layout of a table by column id, set through `withMeta({ mobile: ... })`: the pinned title
 * and actions columns, and the columns that are not shown at all so the remaining ones fit the
 * screen without scrolling under the pinned columns.
 */
export interface MobileTableLayout {
  title?: string;
  actions?: string;
  hidden?: string[];
}

// @tanstack/table-core declares TableMeta as an empty interface and is only a transitive
// dependency, so it cannot be augmented: read the layout through a cast instead.
export function getMobileLayout(table: unknown): MobileTableLayout | undefined {
  const meta = (
    table as { options?: { meta?: { mobile?: MobileTableLayout } } } | undefined
  )?.options?.meta;
  return meta?.mobile;
}

interface ColumnLike<D extends DefaultType> {
  column: { id: string; columnDef: ColumnDef<D, unknown> };
  getContext(): { table: unknown };
}

export function getMobileRoles<D extends DefaultType>(
  items: ColumnLike<D>[]
): MobileColumnRole[] {
  // the layout lives on the table (meta.mobile); cells reach the table through their context
  const layout =
    items.length > 0 ? getMobileLayout(items[0].getContext().table) : undefined;

  let titleAssigned = false;

  return items.map((item): MobileColumnRole => {
    const { id } = item.column;

    if (id === 'select' || id === 'expand') {
      return 'select';
    }

    if (layout) {
      if (layout.hidden?.includes(id)) return 'hidden';
      if (layout.title === id) return 'title';
      if (layout.actions === id) return 'actions';
      return 'other';
    }

    if (isActionColumn(id)) {
      return 'actions';
    }
    if (!titleAssigned) {
      titleAssigned = true;
      return 'title';
    }
    return 'other';
  });
}

/**
 * Left offset of the title column: the width of the checkbox / expand columns in front of it
 * (`--pin-left`, see datatable.css). Falls back to the default widths of those columns.
 */
export function getPinLeft<D extends DefaultType>(
  items: ColumnLike<D>[]
): CSSProperties {
  const widths = items
    .filter((item) => ['select', 'expand'].includes(item.column.id))
    .map((item) => {
      const meta = item.column.columnDef.meta as
        | { width?: number | string }
        | undefined;
      const { width } = meta ?? {};
      if (typeof width === 'number') return `${width}px`;
      if (typeof width === 'string') return width;
      return item.column.id === 'expand' ? '40px' : '50px';
    });

  const pinLeft = widths.length ? `calc(${widths.join(' + ')})` : '0px';
  return { '--pin-left': pinLeft } as CSSProperties;
}

function isActionColumn(id: string) {
  return id === 'actions' || id.endsWith('-actions') || id.endsWith('_actions');
}
