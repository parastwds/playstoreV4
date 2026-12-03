import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ListCard, useContentWidth } from '@/components/cards';
import { searchAction, overflowAction } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { TabbedPager, type TabDef } from '@/components/TabbedPager';
import { ActionBar, Chip, Screen, SectionHeader } from '@/components/ui';
import { type App, getApp } from '@/data/catalog';
import { useStore } from '@/state/store';
import { ACCOUNT, C, F } from '@/theme';

const byName = (a: App, b: App) => a.name.localeCompare(b.name);

function Cards({ apps, removable }: { apps: App[]; removable?: (a: App) => boolean }) {
  const w = useContentWidth();
  const cols = w >= 600 ? 2 : 1;
  const colW = (w - 16 - 8 * (cols - 1)) / cols;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, paddingHorizontal: 8 }}>
      {apps.map((a) => (
        <ListCard key={a.id} app={a} removable={removable?.(a)} style={{ width: colW }} />
      ))}
    </View>
  );
}

function Installed() {
  const { state, updateAll } = useStore();
  const { updates, current } = useMemo(() => {
    const all = Object.keys(state.installs)
      .map(getApp)
      .filter((a): a is App => !!a)
      .sort(byName);
    return {
      updates: all.filter((a) => state.installs[a.id].hasUpdate),
      current: all.filter((a) => !state.installs[a.id].hasUpdate),
    };
  }, [state.installs]);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 8 }}>
      {updates.length > 0 ? (
        <>
          <SectionHeader title="Updates" style={styles.head} right={<Chip big label={`UPDATE ${updates.length}`} onPress={updateAll} />} />
          <Cards apps={updates} />
        </>
      ) : null}
      <SectionHeader title="Up to date" style={styles.head} right={<Text style={styles.count}>{current.length}</Text>} />
      <Cards apps={current} />
    </ScrollView>
  );
}

function All() {
  const { state } = useStore();
  const apps = useMemo(
    () =>
      state.library
        .map(getApp)
        .filter((a): a is App => !!a),
    [state.library],
  );
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 8 }}>
      <Text style={styles.account}>{ACCOUNT}</Text>
      <Cards apps={apps} removable={(a) => !state.installs[a.id]} />
    </ScrollView>
  );
}

export default function MyApps() {
  const { showMenu } = useOverlays();
  const tabs = useMemo<TabDef[]>(
    () => [
      { key: 'installed', label: 'INSTALLED', render: () => <Installed /> },
      { key: 'all', label: 'ALL', render: () => <All /> },
    ],
    [],
  );
  return (
    <Screen>
      <ActionBar title="My Apps" actions={[searchAction(), overflowAction(showMenu, [{ label: 'Settings', onPress: () => router.push('/settings') }])]} />
      <TabbedPager tabs={tabs} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingLeft: 10, paddingRight: 10, height: 48 },
  count: { color: C.heading, fontFamily: F.lightItalic, fontSize: 20 },
  account: { textAlign: 'right', color: C.textPrimary, fontFamily: F.regular, fontSize: 17, paddingRight: 10, paddingTop: 12, paddingBottom: 8 },
});
