import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';

import { overflowAction, searchAction, storeMenu, useChartLayoutItem } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { listTabs } from '@/components/StoreTabs';
import { TabbedPager } from '@/components/TabbedPager';
import { ActionBar, Screen } from '@/components/ui';
import { asKind, categoryFromSlug } from '@/data/catalog';

export default function Category() {
  const params = useLocalSearchParams<{ kind: string; slug: string }>();
  const kind = asKind(params.kind);
  const category = categoryFromSlug(kind, String(params.slug));
  const { showMenu } = useOverlays();
  const layoutItem = useChartLayoutItem();
  const tabs = useMemo(() => listTabs(kind, category), [kind, category]);
  return (
    <Screen>
      <ActionBar title={category} actions={[searchAction(), overflowAction(showMenu, [layoutItem, ...storeMenu()])]} />
      <TabbedPager tabs={tabs} initial={0} />
    </Screen>
  );
}
