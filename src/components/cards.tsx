import { router } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { FlatList, type GestureResponderEvent, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { App } from '@/data/catalog';
import { statusOf, useStore } from '@/state/store';
import { C, F, money } from '@/theme';

import { useOverlays } from './overlays';
import { AppIcon, Icon, OverflowDots, ProgressBar, Stars, Tap, VerifiedBadge } from './ui';

export const openApp = (id: string, action?: 'install' | 'buy') => router.push(action ? `/app/${id}?action=${action}` : `/app/${id}`);

/** Width available for content (window minus side insets), so landscape works. */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return width - insets.left - insets.right;
}

function useCardMenu(app: App) {
  const { state, dispatch } = useStore();
  const { showMenu } = useOverlays();
  return useCallback(
    (e: GestureResponderEvent) => {
      const wished = state.wishlist.includes(app.id);
      const s = statusOf(state, app.id);
      const items = [{ label: wished ? 'Remove from wishlist' : 'Add to wishlist', onPress: () => dispatch({ type: 'wishlist/toggle', id: app.id }) }];
      if (s.kind === 'price') items.push({ label: 'Buy', onPress: () => openApp(app.id, 'buy') });
      else if (s.kind === 'free' || s.kind === 'purchased') items.push({ label: 'Install', onPress: () => openApp(app.id, 'install') });
      else if (s.kind === 'update') items.push({ label: 'Update', onPress: () => openApp(app.id, 'install') });
      else if (s.kind === 'installed') items.push({ label: 'Open', onPress: () => openApp(app.id) });
      showMenu({ x: e.nativeEvent.pageX + 14, y: e.nativeEvent.pageY - 10 }, items);
    },
    [app.id, state, dispatch, showMenu],
  );
}

function StatusLabel({ id, style }: { id: string; style?: object }) {
  const { state } = useStore();
  const s = statusOf(state, id);
  if (s.kind === 'busy') return <ProgressBar progress={s.progress ?? -1} height={3} style={{ width: 84, marginBottom: 6 }} />;
  return <Text style={[styles.status, style]}>{s.label}</Text>;
}

// ---------------------------------------------------------------------------
// List card: 80dp tall, 72dp icon, status at the bottom right.

export const ListCard = React.memo(function ListCard({
  app,
  rank,
  removable,
  style,
}: {
  app: App;
  rank?: number;
  /** My Apps > All: show a remove cross instead of the overflow dots. */
  removable?: boolean;
  style?: object;
}) {
  const { dispatch } = useStore();
  const onMenu = useCardMenu(app);
  return (
    <Tap onPress={() => openApp(app.id)} style={[styles.listCard, style]} accessibilityRole="button" accessibilityLabel={app.name}>
      <View style={styles.listInner}>
        <AppIcon app={app} size={72} />
        <View style={styles.listText}>
          <Text numberOfLines={1} style={styles.listTitle}>
            {rank ? `${rank}. ${app.name}` : app.name}
          </Text>
          <View style={styles.devRow}>
            <Text numberOfLines={1} style={styles.listDev}>
              {app.developer}
            </Text>
            {app.verified ? <VerifiedBadge /> : null}
          </View>
          {app.editorsChoice ? (
            <View style={styles.editorsRow}>
              <Icon name="book-open-variant" size={12} color={C.badgeBlue} />
              <Text style={styles.editorsText}>EDITORS&apos; CHOICE</Text>
            </View>
          ) : (
            <View style={{ marginTop: 5 }}>
              <Stars rating={app.rating} size={12} />
            </View>
          )}
        </View>
        <View style={styles.listStatus}>
          <StatusLabel id={app.id} />
        </View>
        {removable ? (
          <Tap onPress={() => dispatch({ type: 'library/remove', id: app.id })} style={styles.cardOverflow} accessibilityLabel={`Remove ${app.name} from list`} hitSlop={6}>
            <Icon name="close" size={22} color="#BBBBBB" />
          </Tap>
        ) : (
          <Tap onPress={onMenu} style={styles.cardOverflow} accessibilityLabel="More options" hitSlop={6}>
            <OverflowDots size={20} color="#B2B2B2" />
          </Tap>
        )}
      </View>
    </Tap>
  );
});

// ---------------------------------------------------------------------------
// Grid card: 177dp tall, three to a row on a phone.

export const GRID_CARD_H = 177;

export const GridCard = React.memo(function GridCard({ app, width, rank }: { app: App; width: number; rank?: number }) {
  const { state } = useStore();
  const onMenu = useCardMenu(app);
  const s = statusOf(state, app.id);
  const icon = Math.min(96, width - 16);
  return (
    <Tap onPress={() => openApp(app.id)} style={[styles.gridCard, { width }]} accessibilityRole="button" accessibilityLabel={app.name}>
      <View style={{ height: GRID_CARD_H }}>
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          <AppIcon app={app} size={icon} />
        </View>
        <View style={styles.gridPriceRow}>
          {s.kind === 'busy' ? <ProgressBar progress={s.progress ?? -1} height={3} style={{ width: 60, marginTop: 6 }} /> : <Text style={styles.gridPrice}>{s.label}</Text>}
        </View>
        <Text numberOfLines={2} style={styles.gridTitle}>
          {rank ? `${rank}. ${app.name}` : app.name}
        </Text>
        <View style={styles.gridStars}>
          <Stars rating={app.rating} size={11} />
        </View>
        <Tap onPress={onMenu} style={styles.gridOverflow} accessibilityLabel="More options" hitSlop={8}>
          <OverflowDots size={19} color="#B2B2B2" />
        </Tap>
      </View>
    </Tap>
  );
});

// ---------------------------------------------------------------------------
// Feature card (Editors' Choice): banner, name, developer, blurb, price chip.

export function FeatureCard({ app, width }: { app: App; width: number }) {
  const { state } = useStore();
  const s = statusOf(state, app.id);
  const bannerH = Math.round((width * 9) / 18.4);
  return (
    <Tap onPress={() => openApp(app.id)} style={[styles.featureCard, { width }]} accessibilityRole="button" accessibilityLabel={app.name}>
      <View style={{ height: bannerH, backgroundColor: app.color, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -bannerH * 0.2, bottom: -bannerH * 0.35, opacity: 0.22 }}>
          <Icon name={app.glyph as never} size={bannerH * 1.5} color={C.white} />
        </View>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%', backgroundColor: 'rgba(0,0,0,0.18)' }} />
        <View style={{ position: 'absolute', left: 10, top: 10 }}>
          <AppIcon app={{ glyph: app.glyph, color: 'rgba(0,0,0,0.28)' }} size={58} />
        </View>
        <Text style={styles.featureTagline}>{app.tagline}</Text>
      </View>
      <View style={styles.featureBody}>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.featureName}>
              {app.name}
            </Text>
            <View style={styles.devRow}>
              <Text numberOfLines={1} style={[styles.listDev, { fontSize: 14 }]}>
                {app.developer}
              </Text>
              {app.verified ? <VerifiedBadge /> : null}
            </View>
          </View>
          <View style={styles.featurePrice}>
            <Text style={styles.featurePriceText}>{s.kind === 'price' ? money(app.price) : s.label || 'FREE'}</Text>
          </View>
        </View>
        <Text numberOfLines={3} style={styles.featureBlurb}>
          {app.description}
        </Text>
      </View>
    </Tap>
  );
}

// ---------------------------------------------------------------------------
// Lists

export function gridMetrics(contentWidth: number) {
  const cols = contentWidth >= 900 ? 6 : contentWidth >= 600 ? 5 : 3;
  const cardW = Math.floor(((contentWidth - 16 - 8 * (cols - 1)) / cols) * 2) / 2;
  return { cols, cardW };
}

export function AppGrid({ apps, header, ranked }: { apps: App[]; header?: React.ReactElement; ranked?: boolean }) {
  const w = useContentWidth();
  const { cols, cardW } = gridMetrics(w);
  return (
    <FlatList
      key={cols}
      data={apps}
      numColumns={cols}
      keyExtractor={(a, i) => `${a.id}-${i}`}
      renderItem={({ item, index }) => <GridCard app={item} width={cardW} rank={ranked ? index + 1 : undefined} />}
      columnWrapperStyle={{ gap: 8, paddingHorizontal: 8 }}
      ListHeaderComponent={header ?? <View style={{ height: 5 }} />}
      contentContainerStyle={{ paddingBottom: 8 }}
      initialNumToRender={12}
      windowSize={7}
    />
  );
}

export function RankedList({ apps, ranked = true }: { apps: App[]; ranked?: boolean }) {
  const w = useContentWidth();
  const cols = w >= 600 ? 2 : 1;
  const colW = (w - 16 - 8 * (cols - 1)) / cols;
  const style = useMemo(() => ({ width: colW }), [colW]);
  return (
    <FlatList
      key={cols}
      data={apps}
      numColumns={cols}
      keyExtractor={(a, i) => `${a.id}-${i}`}
      renderItem={({ item, index }) => <ListCard app={item} rank={ranked ? index + 1 : undefined} style={cols > 1 ? style : styles.listCardSolo} />}
      columnWrapperStyle={cols > 1 ? { gap: 8, paddingHorizontal: 8 } : undefined}
      ListHeaderComponent={<View style={{ height: 4 }} />}
      contentContainerStyle={{ paddingBottom: 8 }}
      initialNumToRender={8}
      windowSize={7}
    />
  );
}

/** One fixed row of grid cards (home sections, "More by", "Users also installed"). */
export function CardRow({ apps }: { apps: App[] }) {
  const w = useContentWidth();
  const { cols, cardW } = gridMetrics(w);
  return (
    <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 8 }}>
      {apps.slice(0, cols).map((a) => (
        <GridCard key={a.id} app={a} width={cardW} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  listCard: { backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3', marginBottom: 6 },
  listCardSolo: { marginHorizontal: 8 },
  listInner: { height: 80, flexDirection: 'row', paddingLeft: 4, paddingTop: 4 },
  listText: { flex: 1, paddingLeft: 12, paddingRight: 34, paddingTop: 1 },
  listTitle: { color: C.textPrimary, fontFamily: F.regular, fontSize: 16, lineHeight: 21 },
  devRow: { flexDirection: 'row', alignItems: 'center', marginTop: 1 },
  listDev: { color: C.textTertiary, fontFamily: F.regular, fontSize: 13, flexShrink: 1 },
  editorsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  editorsText: { color: C.badgeBlue, fontFamily: F.regular, fontSize: 12, marginLeft: 4 },
  listStatus: { position: 'absolute', right: 8, bottom: 5 },
  status: { color: C.accentText, fontFamily: F.regular, fontSize: 14 },
  cardOverflow: { position: 'absolute', right: 0, top: 0, width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },

  gridCard: { backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3', marginBottom: 6 },
  gridPriceRow: { height: 17, paddingLeft: 6, marginTop: -6, justifyContent: 'center' },
  gridPrice: { color: C.accentText, fontFamily: F.regular, fontSize: 13 },
  gridTitle: { color: C.textPrimary, fontFamily: F.regular, fontSize: 14, lineHeight: 16, paddingLeft: 6, paddingRight: 22, marginTop: 5 },
  gridStars: { position: 'absolute', left: 6, bottom: 6 },
  gridOverflow: { position: 'absolute', right: 0, top: 116, width: 24, height: 30, alignItems: 'center', justifyContent: 'center' },

  featureCard: { backgroundColor: C.card, borderBottomWidth: 2, borderBottomColor: '#D3D3D3', marginBottom: 14, alignSelf: 'center' },
  featureTagline: { position: 'absolute', right: 10, top: 12, width: '52%', textAlign: 'right', color: C.white, fontFamily: F.light, fontSize: 19, lineHeight: 22 },
  featureBody: { paddingHorizontal: 8, paddingTop: 8, paddingBottom: 10 },
  featureName: { color: C.textPrimary, fontFamily: F.regular, fontSize: 17 },
  featurePrice: { backgroundColor: C.accent, paddingHorizontal: 6, height: 20, justifyContent: 'center', marginLeft: 8, marginTop: 2 },
  featurePriceText: { color: C.white, fontFamily: F.regular, fontSize: 13 },
  featureBlurb: { color: C.textTertiary, fontFamily: F.regular, fontSize: 14, lineHeight: 17, marginTop: 4 },
});
