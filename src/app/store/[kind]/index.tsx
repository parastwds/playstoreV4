import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { overflowAction, searchAction, storeMenu, useChartLayoutItem } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { listTabs } from '@/components/StoreTabs';
import { TabbedPager, type TabDef } from '@/components/TabbedPager';
import { ActionBar, Screen, Tap } from '@/components/ui';
import { APP_CATEGORIES, asKind, GAME_CATEGORIES, type Kind, slugify } from '@/data/catalog';
import { C, F } from '@/theme';

function Categories({ kind }: { kind: Kind }) {
  const rows = kind === 'apps' ? ['Games', ...APP_CATEGORIES] : GAME_CATEGORIES;
  return (
    <FlatList
      data={rows}
      keyExtractor={(c) => c}
      ListHeaderComponent={
        <View style={styles.picks}>
          <Tap onPress={() => router.push(`/store/${kind}/editors-choice`)} style={styles.pick} accessibilityRole="button">
            <View style={styles.pickInner}>
              <Text style={styles.pickText}>EDITORS&apos; CHOICE</Text>
            </View>
          </Tap>
          <Tap onPress={() => router.push(`/store/${kind}/staff-picks`)} style={styles.pick} accessibilityRole="button">
            <View style={styles.pickInner}>
              <Text style={styles.pickText}>STAFF PICKS</Text>
            </View>
          </Tap>
        </View>
      }
      renderItem={({ item }) => (
        <Tap
          accessibilityRole="button"
          onPress={() => (kind === 'apps' && item === 'Games' ? router.push('/store/games') : router.push(`/category/${kind}/${slugify(item)}`))}
          style={styles.row}>
          <Text numberOfLines={1} style={styles.rowText}>
            {item.toUpperCase()}
          </Text>
        </Tap>
      )}
    />
  );
}

export default function Store() {
  const params = useLocalSearchParams<{ kind: string; tab?: string }>();
  const kind = asKind(params.kind);
  const { showMenu } = useOverlays();
  const layoutItem = useChartLayoutItem();
  const tabs = useMemo<TabDef[]>(
    () => [{ key: 'categories', label: 'CATEGORIES', render: () => <Categories kind={kind} /> }, ...listTabs(kind)],
    [kind],
  );
  // The 4.0 store opened on its category list; a tab can be requested with ?tab=.
  const initial = Math.max(0, tabs.findIndex((t) => t.key === params.tab));
  return (
    <Screen>
      <ActionBar title={kind === 'games' ? 'Games' : 'Apps'} actions={[searchAction(), overflowAction(showMenu, [layoutItem, ...storeMenu()])]} />
      <TabbedPager tabs={tabs} initial={initial} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  picks: { flexDirection: 'row', gap: 8, paddingHorizontal: 8, paddingTop: 8, paddingBottom: 1 },
  pick: { flex: 1, backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3' },
  pickInner: { height: 40, alignItems: 'center', justifyContent: 'center' },
  pickText: { color: '#666666', fontFamily: F.regular, fontSize: 14 },
  row: { height: 55, justifyContent: 'center', paddingLeft: 10, paddingRight: 10, borderBottomWidth: 2, borderBottomColor: '#DDDDDD' },
  rowText: { color: C.accentText, fontFamily: F.bold, fontSize: 17 },
});
