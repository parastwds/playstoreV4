import React from 'react';

import { type Kind, type ListKey, listFor } from '@/data/catalog';

import { AppGrid, RankedList } from './cards';
import type { TabDef } from './TabbedPager';

const LIST_TABS: { key: ListKey; label: string; grid?: boolean }[] = [
  { key: 'top-paid', label: 'TOP PAID' },
  { key: 'top-free', label: 'TOP FREE' },
  { key: 'top-grossing', label: 'TOP GROSSING' },
  { key: 'top-new-paid', label: 'TOP NEW PAID' },
  { key: 'top-new-free', label: 'TOP NEW FREE' },
  { key: 'trending', label: 'TRENDING', grid: true },
];

/** The chart tabs shared by the store front and the category pages. */
export function listTabs(kind: Kind, category?: string): TabDef[] {
  return LIST_TABS.map((t) => ({
    key: t.key,
    label: t.label,
    render: () => (t.grid ? <AppGrid apps={listFor(kind, t.key, category)} /> : <RankedList apps={listFor(kind, t.key, category)} />),
  }));
}
