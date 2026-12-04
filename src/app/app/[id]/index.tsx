import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CardRow } from '@/components/cards';
import { searchAction } from '@/components/menus';
import { useOverlays } from '@/components/overlays';
import { ReviewItem } from '@/components/ReviewItem';
import {
  ActionBar,
  AppIcon,
  type BarAction,
  Checkbox,
  Chip,
  Expandable,
  HoloButton,
  HoloDialog,
  Icon,
  type IconName,
  ProgressBar,
  Screen,
  Stars,
  Tap,
  VerifiedBadge,
} from '@/components/ui';
import { alsoInstalled, type App, getApp, moreBy, reviewsFor } from '@/data/catalog';
import { useStore } from '@/state/store';
import { ACCOUNT, BALANCE, C, F, money, withCommas } from '@/theme';

type Dialog = null | 'permissions' | 'buy' | 'payment' | 'uninstall' | 'review';

export default function AppDetails() {
  const params = useLocalSearchParams<{ id: string; action?: string }>();
  const app = getApp(String(params.id));
  if (!app) {
    return (
      <Screen>
        <ActionBar title="Apps" />
        <Text style={styles.missing}>Item not found.</Text>
      </Screen>
    );
  }
  return <Details app={app} action={params.action} />;
}

function Details({ app, action }: { app: App; action?: string }) {
  const { state, dispatch, startInstall, cancelInstall } = useStore();
  const { showMenu, toast } = useOverlays();
  // Arriving from a card's overflow menu ("Install" / "Buy") opens that flow straight away.
  const [dialog, setDialog] = useState<Dialog>(() => {
    const e = state.installs[app.id];
    const has = app.price === 0 || state.purchased.includes(app.id);
    if (e) return null;
    if (action === 'buy' && !has) return 'buy';
    if (action === 'install' && has) return 'permissions';
    return null;
  });
  const [allPerms, setAllPerms] = useState(false);
  const [draft, setDraft] = useState({ stars: 0, title: '', body: '' });

  const entry = state.installs[app.id];
  const owned = app.price === 0 || state.purchased.includes(app.id);
  const wished = state.wishlist.includes(app.id);
  const busy = entry?.state === 'downloading' || entry?.state === 'installing';
  const isInstalled = entry?.state === 'installed';
  const mine = state.myReviews[app.id];

  // "Update" from a card menu starts the download once, with no dialog.
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (action === 'install' && isInstalled && entry?.hasUpdate) startInstall(app.id);
  }, [action, isInstalled, entry?.hasUpdate, startInstall, app.id]);

  const close = () => setDialog(null);
  const openReview = (stars: number) => {
    setDraft({ stars, title: mine?.title ?? '', body: mine?.body ?? '' });
    setDialog('review');
  };

  const actions: BarAction[] = [
    searchAction(),
    !owned
      ? { icon: wished ? 'bookmark-check' : 'bookmark-plus', label: wished ? 'Remove from wishlist' : 'Add to wishlist', onPress: () => { dispatch({ type: 'wishlist/toggle', id: app.id }); toast(wished ? 'Removed from wishlist' : 'Added to wishlist'); } }
      : { icon: 'share-variant', label: 'Share', onPress: () => toast('Sharing is not available in this recreation') },
    {
      icon: 'dots-vertical',
      label: 'More options',
      onPress: (anchor) =>
        showMenu(anchor, [
          { label: wished ? 'Remove from wishlist' : 'Add to wishlist', onPress: () => dispatch({ type: 'wishlist/toggle', id: app.id }) },
          { label: 'Flag as inappropriate', onPress: () => toast('Thanks. Nothing was sent.') },
        ]),
    },
  ];

  const reviews = reviewsFor(app.id, 3);
  const others = moreBy(app);
  const also = alsoInstalled(app);
  const maxBar = Math.max(...app.histogram);
  const perms = allPerms ? app.permissions : app.permissions.slice(0, 4);

  return (
    <Screen>
      <ActionBar title={app.kind === 'games' ? 'Games' : 'Apps'} actions={actions} />

      {/* Pinned header: icon, name, developer and the action buttons. */}
      <View style={styles.header}>
        <View style={{ position: 'absolute', left: 8, top: 9 }}>
          <AppIcon app={app} size={120} />
        </View>
        <View style={styles.headText}>
          <Text numberOfLines={1} style={styles.name}>
            {app.name}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 1 }}>
            <Text numberOfLines={1} style={styles.dev}>
              {app.developer.toUpperCase()}
            </Text>
            {app.verified ? <VerifiedBadge size={12} /> : null}
          </View>
        </View>
        {busy ? (
          <View style={styles.progressArea}>
            <View style={{ flex: 1 }}>
              <Text style={styles.progressText}>{entry?.state === 'installing' ? 'Installing…' : 'Downloading…'}</Text>
              <ProgressBar progress={entry?.state === 'installing' || (entry?.progress ?? 0) === 0 ? -1 : entry!.progress} height={4} style={{ marginTop: 5 }} />
            </View>
            <Tap onPress={() => cancelInstall(app.id)} style={styles.cancel} accessibilityLabel="Cancel download" hitSlop={8}>
              <Icon name="close" size={26} color="#8A8A8A" />
            </Tap>
          </View>
        ) : (
          <View style={styles.buttons}>
            {isInstalled ? (
              <>
                {entry?.hasUpdate ? (
                  <HoloButton label="Update" onPress={() => startInstall(app.id)} />
                ) : (
                  <HoloButton label="Open" variant="dark" onPress={() => toast(`${app.name} would open here`)} />
                )}
                <HoloButton label="Uninstall" variant="dark" onPress={() => setDialog('uninstall')} style={{ marginTop: 6 }} />
              </>
            ) : owned ? (
              <HoloButton label="Install" onPress={() => setDialog('permissions')} />
            ) : (
              <HoloButton label={money(app.price)} onPress={() => setDialog('buy')} />
            )}
          </View>
        )}
      </View>
      <View style={styles.rule} />

      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shots} contentContainerStyle={{ gap: 4 }}>
          {app.hasVideo ? <VideoThumb app={app} /> : null}
          {[0, 1, 2, 3].map((i) => (
            <FakeShot key={i} app={app} variant={i} />
          ))}
        </ScrollView>

        <View style={styles.info}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Stars rating={app.rating} size={12} />
              <Text style={[styles.meta, { marginLeft: 7 }]}>{withCommas(app.ratingCount)}</Text>
            </View>
            <Text style={[styles.meta, { marginTop: 3 }]}>{app.downloads} downloads</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.meta}>{app.updated}</Text>
            <Text style={[styles.meta, { marginTop: 3 }]}>{app.size}</Text>
          </View>
        </View>

        {app.topDeveloper ? (
          <View style={[styles.line, { height: 30 }]}>
            <Icon name="rhombus" size={11} color={C.badgeBlue} />
            <Text style={styles.topDev}>TOP DEVELOPER</Text>
          </View>
        ) : null}

        {isInstalled ? (
          <Tap onPress={() => dispatch({ type: 'autoUpdate/toggle', id: app.id })} style={styles.line} accessibilityRole="checkbox" accessibilityState={{ checked: !entry?.autoUpdate }}>
            <View style={styles.lineInner}>
              <Checkbox checked={!entry?.autoUpdate} />
              <Text style={styles.autoText}>Do not auto-update</Text>
            </View>
          </Tap>
        ) : null}

        <View style={styles.line}>
          <Text style={styles.h}>{mine ? 'Your review' : 'Rate & review'}</Text>
          <View style={{ flexDirection: 'row' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Tap key={n} onPress={() => openReview(n)} accessibilityLabel={`Rate ${n} stars`} hitSlop={4}>
                <Icon name={mine && mine.stars >= n ? 'star' : 'star-outline'} size={25} color={mine && mine.stars >= n ? C.accentText : '#B5B5B5'} />
              </Tap>
            ))}
          </View>
        </View>
        {mine && (mine.title || mine.body) ? (
          <View style={styles.block}>
            {mine.title ? <Text style={styles.myTitle}>{mine.title}</Text> : null}
            {mine.body ? <Text style={styles.body}>{mine.body}</Text> : null}
          </View>
        ) : null}

        <Text style={styles.hBlock}>What&apos;s new</Text>
        <View style={styles.block}>
          <Expandable text={app.whatsNew} lines={5} />
        </View>

        <Text style={styles.hBlock}>Description</Text>
        <View style={styles.block}>
          <Expandable text={app.description} lines={5} />
        </View>

        <Text style={[styles.hBlock, styles.reviewsHead]}>Reviews</Text>
        <View style={styles.ratings}>
          {/* The box stretches to the height of the five histogram rows beside it. */}
          <View style={styles.avgBox}>
            <View style={styles.avgHead}>
              <Text style={styles.avgHeadText}>Average</Text>
            </View>
            <View style={styles.avgBody}>
              <Text style={styles.avgNum}>{app.rating.toFixed(1)}</Text>
              <Stars rating={app.rating} size={13} />
              <Text style={styles.avgCount}>{withCommas(app.ratingCount)}</Text>
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            {app.histogram.map((n, i) => (
              <View key={i} style={styles.histRow}>
                <Text style={styles.histLabel}>{5 - i === 1 ? '1 star' : `${5 - i} stars`}</Text>
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <View style={{ height: 21, width: `${Math.max(2, (n / maxBar) * 100)}%`, backgroundColor: '#C9C9C9' }} />
                </View>
                <Text style={styles.histCount}>{withCommas(n)}</Text>
              </View>
            ))}
          </View>
        </View>
        {reviews.map((r, i) => (
          <ReviewItem key={i} review={r} divider={i > 0} />
        ))}
        <View style={styles.chipRow}>
          <Chip label="ALL REVIEWS" onPress={() => router.push(`/app/${app.id}/reviews`)} />
        </View>

        {others.length > 0 ? (
          <>
            <View style={styles.rowHead}>
              <Text style={styles.h}>More by {app.developer}</Text>
              <Chip label="MORE" onPress={() => router.push(`/search?q=${encodeURIComponent(app.developer)}`)} />
            </View>
            <CardRow apps={others} />
          </>
        ) : null}

        <View style={styles.rowHead}>
          <Text style={styles.h}>Users Also Installed</Text>
          <Chip label="MORE" onPress={() => router.push(`/store/${app.kind}?tab=trending`)} />
        </View>
        <CardRow apps={also} />

        <Text style={styles.hBlock}>Developer</Text>
        {(
          [
            ['web', 'Visit website'],
            ['email-outline', 'Send email'],
            ['shield-lock-outline', 'Privacy policy'],
          ] as [IconName, string][]
        ).map(([icon, label]) => (
          <Tap key={label} onPress={() => toast(`${label}: not available in this recreation`)} style={styles.devRow} accessibilityRole="button">
            <View style={styles.lineInner}>
              <Icon name={icon} size={20} color="#8A8A8A" />
              <Text style={styles.devRowText}>{label}</Text>
            </View>
          </Tap>
        ))}
        <Tap onPress={() => { setAllPerms(true); setDialog('permissions'); }} style={styles.devRow} accessibilityRole="button">
          <View style={styles.lineInner}>
            <Icon name="lock-outline" size={20} color="#8A8A8A" />
            <Text style={styles.devRowText}>Permissions ({app.permissions.length})</Text>
          </View>
        </Tap>
      </ScrollView>

      {/* Install: permissions first, then the simulated download. */}
      <HoloDialog
        visible={dialog === 'permissions'}
        onClose={close}
        title="App permissions"
        action={
          busy || (isInstalled && !entry?.hasUpdate)
            ? { label: 'OK', onPress: close }
            : { label: 'ACCEPT', onPress: () => { close(); if (owned) startInstall(app.id); else setDialog('buy'); } }
        }>
        <ScrollView style={{ maxHeight: 330 }}>
          {perms.map((p) => (
            <View key={p.title} style={styles.perm}>
              <Text style={styles.permTitle}>{p.title}</Text>
              <Text style={styles.permDetail}>{p.detail}</Text>
            </View>
          ))}
          {!allPerms && app.permissions.length > 4 ? (
            <Tap onPress={() => setAllPerms(true)} style={styles.seeAll} accessibilityRole="button">
              <View style={styles.seeAllInner}>
                <Text style={styles.permTitle}>See all</Text>
                <Icon name="chevron-down" size={22} color="#8A8A8A" />
              </View>
            </Tap>
          ) : null}
        </ScrollView>
      </HoloDialog>

      {/* Purchase. Looks the part; nothing is charged. */}
      <HoloDialog
        visible={dialog === 'buy'}
        onClose={close}
        action={{ label: 'BUY', onPress: () => { dispatch({ type: 'purchase', id: app.id }); setDialog('permissions'); } }}>
        <View style={styles.buyTop}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.buyName}>
              {app.name}
            </Text>
            <Text style={styles.buyBalance}>Play balance: {BALANCE}</Text>
          </View>
          <Tap onPress={() => setDialog('payment')} accessibilityRole="button" accessibilityLabel="Payment options" hitSlop={8}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.buyPrice}>{money(app.price)}</Text>
              <Icon name="chevron-down" size={20} color={C.accentText} />
            </View>
          </Tap>
        </View>
        <View style={{ height: 78 }} />
      </HoloDialog>

      <HoloDialog visible={dialog === 'payment'} onClose={() => setDialog('buy')} title="Payment options" subtitle={ACCOUNT}>
        <Tap onPress={() => setDialog('buy')} style={styles.payRow} accessibilityRole="button">
          <View style={styles.payInner}>
            <Text style={[styles.payText, { flex: 1 }]}>Play balance: {BALANCE}</Text>
            <Icon name="check" size={22} color="#777777" />
          </View>
        </Tap>
        <Text style={styles.payHeader}>OTHER OPTIONS</Text>
        {(
          [
            ['gift', 'Redeem code'],
            ['credit-card-plus-outline', 'Add payment method'],
          ] as [IconName, string][]
        ).map(([icon, label]) => (
          <Tap key={label} onPress={() => { setDialog('buy'); toast('Not available in this recreation'); }} style={styles.payRow} accessibilityRole="button">
            <View style={styles.payInner}>
              <Icon name={icon} size={22} color="#8A8A8A" />
              <Text style={[styles.payText, { marginLeft: 14 }]}>{label}</Text>
            </View>
          </Tap>
        ))}
      </HoloDialog>

      <HoloDialog
        visible={dialog === 'uninstall'}
        onClose={close}
        title={app.name}
        buttons={[
          { label: 'Cancel', onPress: close },
          { label: 'OK', onPress: () => { dispatch({ type: 'uninstall', id: app.id }); close(); } },
        ]}>
        <Text style={styles.confirm}>Do you want to uninstall this app?</Text>
      </HoloDialog>

      <HoloDialog
        visible={dialog === 'review'}
        onClose={close}
        title={`Rate ${app.name}`}
        buttons={[
          { label: 'Cancel', onPress: close },
          { label: 'OK', onPress: () => { if (draft.stars > 0) dispatch({ type: 'review', id: app.id, review: draft }); close(); } },
        ]}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Tap key={n} onPress={() => setDraft((d) => ({ ...d, stars: n }))} accessibilityLabel={`${n} stars`}>
                <Icon name={draft.stars >= n ? 'star' : 'star-outline'} size={38} color={draft.stars >= n ? C.holoBlue : '#B5B5B5'} />
              </Tap>
            ))}
          </View>
          <TextInput value={draft.title} onChangeText={(t) => setDraft((d) => ({ ...d, title: t }))} placeholder="Title" placeholderTextColor="#AAAAAA" style={styles.input} maxLength={60} />
          <TextInput value={draft.body} onChangeText={(t) => setDraft((d) => ({ ...d, body: t }))} placeholder="Comment" placeholderTextColor="#AAAAAA" style={[styles.input, { height: 70 }]} multiline maxLength={400} />
        </View>
      </HoloDialog>
    </Screen>
  );
}

/** Drawn stand-in for an app screenshot: a tiny Holo-ish screen tinted with the app color. */
function FakeShot({ app, variant }: { app: App; variant: number }) {
  const game = app.kind === 'games';
  return (
    <View style={[styles.shot, { backgroundColor: game ? app.color : '#F4F4F4' }]}>
      {game ? (
        <>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 40 + variant * 14, backgroundColor: 'rgba(0,0,0,0.22)' }} />
          <View style={{ position: 'absolute', left: 14 + variant * 16, top: 52 + variant * 10, opacity: 0.9 }}>
            <Icon name={app.glyph as IconName} size={48} color={C.white} />
          </View>
          <View style={{ position: 'absolute', left: 6, top: 6, width: 34, height: 6, backgroundColor: 'rgba(255,255,255,0.7)' }} />
          <View style={{ position: 'absolute', right: 6, top: 6, width: 18, height: 6, backgroundColor: 'rgba(255,255,255,0.7)' }} />
        </>
      ) : (
        <>
          <View style={{ height: 7, backgroundColor: '#000' }} />
          <View style={{ height: 16, backgroundColor: app.color }} />
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', height: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#D8D8D8', paddingHorizontal: 5 }}>
              {variant % 2 === 0 ? <View style={{ width: 11, height: 11, backgroundColor: i % 3 === variant % 3 ? app.color : '#CFCFCF', marginRight: 5 }} /> : null}
              <View style={{ flex: 1 }}>
                <View style={{ height: 3, width: `${50 + ((i * 17 + variant * 23) % 45)}%`, backgroundColor: '#8F8F8F' }} />
                <View style={{ height: 2, width: `${30 + ((i * 29 + variant * 11) % 50)}%`, backgroundColor: '#C6C6C6', marginTop: 3 }} />
              </View>
            </View>
          ))}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 9, backgroundColor: '#000' }} />
        </>
      )}
    </View>
  );
}

function VideoThumb({ app }: { app: App }) {
  return (
    <View style={[styles.video, { backgroundColor: app.color }]}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' }} />
      <View style={{ position: 'absolute', right: -20, bottom: -30, opacity: 0.25 }}>
        <Icon name={app.glyph as IconName} size={170} color={C.white} />
      </View>
      <Icon name="play-circle-outline" size={46} color={C.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  missing: { padding: 24, color: C.textSecondary, fontFamily: F.regular, fontSize: 16 },
  header: { height: 138, backgroundColor: '#E3E3E3' },
  headText: { position: 'absolute', left: 136, right: 10, top: 8 },
  name: { color: C.textPrimary, fontFamily: F.regular, fontSize: 22, lineHeight: 27 },
  dev: { color: C.textSecondary, fontFamily: F.regular, fontSize: 13, flexShrink: 1 },
  buttons: { position: 'absolute', right: 10, bottom: 10, width: 140 },
  progressArea: { position: 'absolute', left: 136, right: 6, bottom: 14, flexDirection: 'row', alignItems: 'flex-end' },
  progressText: { color: '#9A9A9A', fontFamily: F.regular, fontSize: 13 },
  cancel: { width: 34, height: 30, alignItems: 'center', justifyContent: 'center', marginLeft: 6, marginBottom: -8 },
  rule: { height: 2, backgroundColor: C.accent },

  shots: { height: 180, backgroundColor: '#DCDCDC' },
  shot: { width: 108, height: 180, overflow: 'hidden' },
  video: { width: 240, height: 180, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  info: { flexDirection: 'row', paddingHorizontal: 10, height: 49, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#DDDDDD' },
  meta: { color: C.textMeta, fontFamily: F.regular, fontSize: 13 },
  line: { height: 47, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#DDDDDD' },
  lineInner: { flexDirection: 'row', alignItems: 'center' },
  topDev: { flex: 1, color: C.badgeBlue, fontFamily: F.regular, fontSize: 15, marginLeft: 6 },
  autoText: { color: '#555555', fontFamily: F.regular, fontSize: 16, marginLeft: 8 },
  h: { color: C.heading, fontFamily: F.lightItalic, fontSize: 19, flexShrink: 1 },
  hBlock: { color: C.heading, fontFamily: F.lightItalic, fontSize: 19, paddingHorizontal: 10, paddingTop: 12, paddingBottom: 8 },
  rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 10, paddingRight: 16, height: 50, marginTop: 4 },
  block: { paddingHorizontal: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#DDDDDD' },
  body: { color: C.textSecondary, fontFamily: F.regular, fontSize: 15, lineHeight: 22 },
  myTitle: { color: C.textPrimary, fontFamily: F.bold, fontSize: 15, marginTop: 8 },

  reviewsHead: { paddingTop: 20, paddingBottom: 14 },
  ratings: { flexDirection: 'row', paddingLeft: 10, paddingRight: 34, paddingBottom: 26 },
  avgBox: { width: 90, borderWidth: 1, borderColor: '#777777', backgroundColor: '#EDEDED' },
  avgHead: { height: 32, backgroundColor: '#777777', alignItems: 'center', justifyContent: 'center' },
  avgHeadText: { color: C.white, fontFamily: F.regular, fontSize: 17 },
  avgBody: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avgNum: { color: '#555555', fontFamily: F.bold, fontSize: 34, lineHeight: 40 },
  avgCount: { color: '#555555', fontFamily: F.regular, fontSize: 16, marginTop: 4 },
  histRow: { flexDirection: 'row', alignItems: 'center', height: 27 },
  histLabel: { width: 62, color: '#555555', fontFamily: F.regular, fontSize: 16 },
  histCount: { width: 86, textAlign: 'right', color: '#555555', fontFamily: F.regular, fontSize: 16 },
  chipRow: { alignItems: 'flex-end', paddingRight: 16, paddingVertical: 8 },

  devRow: { height: 46, justifyContent: 'center', paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#DDDDDD' },
  devRowText: { color: '#555555', fontFamily: F.regular, fontSize: 16, marginLeft: 14 },

  perm: { marginHorizontal: 8, paddingHorizontal: 12, paddingTop: 9, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#DCDCDC' },
  permTitle: { color: C.textPrimary, fontFamily: F.regular, fontSize: 16 },
  permDetail: { color: C.textSecondary, fontFamily: F.regular, fontSize: 13, marginTop: 1 },
  seeAll: { marginHorizontal: 8 },
  seeAllInner: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 12, paddingRight: 10 },
  buyTop: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingTop: 16 },
  buyName: { color: C.textPrimary, fontFamily: F.regular, fontSize: 19 },
  buyBalance: { color: '#999999', fontFamily: F.regular, fontSize: 13, marginTop: 2 },
  buyPrice: { color: C.accentText, fontFamily: F.regular, fontSize: 19, marginRight: 2 },
  payRow: { marginHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#DCDCDC' },
  payInner: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  payText: { color: C.textPrimary, fontFamily: F.regular, fontSize: 16 },
  payHeader: { marginHorizontal: 8, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 6, color: '#8A8A8A', fontFamily: F.bold, fontSize: 12, borderBottomWidth: 2, borderBottomColor: '#C8C8C8' },
  confirm: { color: C.textSecondary, fontFamily: F.regular, fontSize: 16, padding: 16 },
  input: { borderBottomWidth: 1, borderBottomColor: C.holoBlue, color: C.textPrimary, fontFamily: F.regular, fontSize: 16, paddingVertical: 6, marginTop: 8 },
});
