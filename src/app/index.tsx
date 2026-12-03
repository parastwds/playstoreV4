import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CardRow } from '@/components/cards';
import { overflowAction, searchAction, storeMenu } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { ActionBar, Chip, HoloDialog, Icon, type IconName, Screen, SectionHeader, Tap } from '@/components/ui';
import { type Kind, listFor, staffPicks } from '@/data/catalog';
import { useStore } from '@/state/store';
import { BRAND, C, F } from '@/theme';

function Tile({ label, icon, kind }: { label: string; icon: IconName; kind: Kind }) {
  return (
    <Tap onPress={() => router.push(`/store/${kind}`)} style={styles.tile} accessibilityRole="button" accessibilityLabel={label}>
      <View style={styles.tileInner}>
        <Icon name={icon} size={26} color={C.accentText} />
        <Text style={styles.tileText}>{label}</Text>
      </View>
    </Tap>
  );
}

export default function Home() {
  const { state, dispatch } = useStore();
  const { showMenu } = useOverlays();
  const [help, setHelp] = useState(false);
  const [fade] = useState(() => new Animated.Value(0));

  // The real app showed its bare gray background for a beat before content arrived.
  useEffect(() => {
    if (!state.hydrated) return;
    const a = Animated.timing(fade, { toValue: 1, duration: 220, delay: 300, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [state.hydrated, fade]);

  const more = (kind: Kind, tab: string) => () => router.push(`/store/${kind}?tab=${tab}`);
  const sections = [
    { title: 'Recommended for you', apps: listFor('apps', 'featured'), onMore: more('apps', 'trending') },
    { title: 'Top free games', apps: listFor('games', 'top-free'), onMore: more('games', 'top-free') },
    { title: 'Top paid apps', apps: listFor('apps', 'top-paid'), onMore: more('apps', 'top-paid') },
    { title: 'Staff picks', apps: staffPicks('apps'), onMore: () => router.push('/store/apps/staff-picks') },
    { title: 'Trending games', apps: listFor('games', 'trending'), onMore: more('games', 'trending') },
  ];

  return (
    <Screen>
      <ActionBar
        variant="neutral"
        showUp={false}
        title={BRAND}
        actions={[
          searchAction(),
          overflowAction(showMenu, [...storeMenu(), { label: 'Help', onPress: () => setHelp(true) }]),
        ]}
      />
      <View style={{ flex: 1 }}>
        <Animated.View pointerEvents="none" style={[styles.band, { opacity: fade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]} />
        <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 10 }}>
          <View style={styles.tiles}>
            <Tile label="APPS" icon="apps" kind="apps" />
            <Tile label="GAMES" icon="gamepad-variant" kind="games" />
          </View>
          {!state.welcomeDismissed ? (
            <View style={styles.welcome}>
              <Text style={styles.welcomeTitle}>We&apos;ve changed a few{'\n'}things around here</Text>
              <Text style={styles.welcomeBody}>The {BRAND} has a new design to make it easier to browse and discover new favorites. Enjoy!</Text>
              <Tap onPress={() => dispatch({ type: 'welcome/dismiss' })} style={styles.welcomeBtn} accessibilityRole="button">
                <Text style={styles.welcomeBtnText}>GOT IT</Text>
              </Tap>
            </View>
          ) : null}
          {sections.map((s) => (
            <View key={s.title}>
              <SectionHeader title={s.title} right={<Chip label="MORE" onPress={s.onMore} />} />
              <CardRow apps={s.apps} />
            </View>
          ))}
        </ScrollView>
        </Animated.View>
      </View>
      <HoloDialog visible={help} onClose={() => setHelp(false)} title="Help" buttons={[{ label: 'OK', onPress: () => setHelp(false) }]}>
        <Text style={styles.helpText}>Play Store 4 recreation — a UI study. Nothing here is downloaded, installed or charged.</Text>
      </HoloDialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0, top: 0, height: 46, backgroundColor: '#EAEAEA', borderBottomWidth: 2, borderBottomColor: '#C8C8C8' },
  tiles: { flexDirection: 'row', gap: 8, paddingHorizontal: 8, paddingTop: 8 },
  tile: { flex: 1, backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3' },
  tileInner: { height: 46, flexDirection: 'row', alignItems: 'center', paddingLeft: 10 },
  tileText: { color: '#666666', fontFamily: F.regular, fontSize: 14, marginLeft: 14 },
  welcome: { margin: 8, marginBottom: 0, backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3', borderTopWidth: 3, borderTopColor: C.holoBlue, padding: 12 },
  welcomeTitle: { color: C.textPrimary, fontFamily: F.bold, fontSize: 19, lineHeight: 23 },
  welcomeBody: { color: C.textSecondary, fontFamily: F.regular, fontSize: 13, lineHeight: 18, marginTop: 6 },
  welcomeBtn: { alignSelf: 'flex-end', marginTop: 6, paddingHorizontal: 8, paddingVertical: 6 },
  welcomeBtnText: { color: C.accentText, fontFamily: F.bold, fontSize: 13 },
  helpText: { color: C.textSecondary, fontFamily: F.regular, fontSize: 15, lineHeight: 21, padding: 16 },
});
