import React, { useMemo } from 'react';

import { type Kind, type ListKey, listFor } from '@/data/catalog';
import { useStore } from '@/state/store';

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

/** One chart. Trending is always a grid; the ranked charts follow the list/grid choice in the overflow menu. */
function Chart({ kind, listKey, category, alwaysGrid }: { kind: Kind; listKey: ListKey; category?: string; alwaysGrid?: boolean }) {
  const { state } = useStore();
  const apps = useMemo(() => listFor(kind, listKey, category), [kind, listKey, category]);
  if (alwaysGrid) return <AppGrid apps={apps} />;
  return state.chartLayout === 'grid' ? <AppGrid apps={apps} ranked /> : <RankedList apps={apps} />;
}

/** The chart tabs shared by the store front and the category pages. */
export function listTabs(kind: Kind, category?: string): TabDef[] {
  return LIST_TABS.map((t) => ({
    key: t.key,
    label: t.label,
    render: () => <Chart kind={kind} listKey={t.key} category={category} alwaysGrid={t.grid} />,
  }));
}
