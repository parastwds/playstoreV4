import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { AppGrid } from '@/components/cards';
import { overflowAction, searchAction, storeMenu } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { ActionBar, Screen, SectionHeader } from '@/components/ui';
import { asKind, staffPicks } from '@/data/catalog';

export default function StaffPicks() {
  const kind = asKind(useLocalSearchParams<{ kind: string }>().kind);
  const { showMenu } = useOverlays();
  return (
    <Screen>
      <ActionBar title="Staff Picks" actions={[searchAction(), overflowAction(showMenu, storeMenu())]} />
      <AppGrid apps={staffPicks(kind)} header={<SectionHeader title="Staff Picks" />} />
    </Screen>
  );
}
