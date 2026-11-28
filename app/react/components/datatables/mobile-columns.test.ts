import { CSSProperties } from 'react';
import { ColumnDef } from '@tanstack/react-table';

import { getMobileRoles, getPinLeft } from './mobile-columns';

interface Item {
  column: { id: string; columnDef: ColumnDef<object, unknown> };
  getContext(): { table: unknown };
}

function item(id: string, meta?: unknown, tableMeta?: unknown): Item {
  return {
    column: { id, columnDef: { meta } as ColumnDef<object, unknown> },
    getContext: () => ({ table: { options: { meta: tableMeta } } }),
  };
}

describe('getMobileRoles', () => {
  it('pins select and expand columns, uses the first column as title and the actions column', () => {
    expect(
      getMobileRoles([
        item('select'),
        item('expand'),
        item('name'),
        item('state'),
        item('actions'),
        item('stack'),
      ])
    ).toEqual(['select', 'select', 'title', 'other', 'actions', 'other']);
  });

  it('recognises action columns by id suffix', () => {
    expect(
      getMobileRoles([item('name'), item('quick-actions'), item('stack')])
    ).toEqual(['title', 'actions', 'other']);
  });

  it('follows the declared layout and hides the columns it lists as hidden', () => {
    const meta = {
      mobile: {
        title: 'name',
        actions: 'actions',
        hidden: ['stack'],
      },
    };

    expect(
      getMobileRoles([
        item('select', undefined, meta),
        item('name', undefined, meta),
        item('state', undefined, meta),
        item('actions', undefined, meta),
        item('stack', undefined, meta),
      ])
    ).toEqual(['select', 'title', 'other', 'actions', 'hidden']);
  });

  it('returns no roles for an empty row', () => {
    expect(getMobileRoles([])).toEqual([]);
  });
});

describe('getPinLeft', () => {
  it('is the width of the checkbox column in front of the title', () => {
    expect(
      getPinLeft([item('select', { width: '50px' }), item('name')])
    ).toEqual({ '--pin-left': 'calc(50px)' } as CSSProperties);
  });

  it('adds the expand column width and falls back to the default widths', () => {
    expect(getPinLeft([item('expand'), item('select'), item('name')])).toEqual({
      '--pin-left': 'calc(40px + 50px)',
    } as CSSProperties);
  });

  it('is zero without a checkbox or expand column', () => {
    expect(getPinLeft([item('name')])).toEqual({
      '--pin-left': '0px',
    } as CSSProperties);
  });
});
