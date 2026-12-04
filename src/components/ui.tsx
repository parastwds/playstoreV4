import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { App } from '@/data/catalog';
import { BRAND, C, F, S } from '@/theme';

export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;
export const Icon = MaterialCommunityIcons;

/** Holo overflow glyph: three stacked squares (the Material icon font only has round dots). */
export function OverflowDots({ size, color }: { size: number; color: string }) {
  const dot = Math.round(size * 0.17);
  const gap = Math.max(2, Math.round(size * 0.1));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', gap }}>
      <View style={{ width: dot, height: dot, backgroundColor: color }} />
      <View style={{ width: dot, height: dot, backgroundColor: color }} />
      <View style={{ width: dot, height: dot, backgroundColor: color }} />
    </View>
  );
}

/** Pressable with the flat Holo-blue pressed highlight (Holo had no ripples). */
export function Tap({ style, children, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return (
    <Pressable {...rest} style={style}>
      {({ pressed }) => (
        <>
          {children}
          {pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.pressed }]} /> : null}
        </>
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen frame. On a device the system draws the status and navigation bars;
// on web we draw stand-ins so the page lines up with the 384x640 references.

function useClock() {
  const fmt = () => {
    const d = new Date();
    return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function WebStatusBar() {
  const time = useClock();
  return (
    <View style={styles.webStatus}>
      <Icon name="wifi" size={17} color={C.holoBlue} />
      <Icon name="signal" size={16} color={C.holoBlue} style={{ marginLeft: 4 }} />
      <Icon name="battery" size={17} color={C.holoBlue} style={{ marginLeft: 3 }} />
      <Text style={styles.webClock}>{time}</Text>
    </View>
  );
}

function WebNavBar() {
  return (
    <View style={styles.webNav}>
      <Pressable style={styles.webNavBtn} onPress={() => (router.canGoBack() ? router.back() : null)} accessibilityLabel="Back">
        <Icon name="arrow-u-left-top" size={26} color="#E0E0E0" />
      </Pressable>
      <Pressable style={styles.webNavBtn} onPress={() => router.dismissTo('/')} accessibilityLabel="Home">
        <Icon name="home-outline" size={28} color="#E0E0E0" />
      </Pressable>
      <View style={styles.webNavBtn}>
        <Icon name="checkbox-multiple-blank-outline" size={24} color="#E0E0E0" />
      </View>
    </View>
  );
}

const NO_LETTERBOX = { top: 0, bottom: 0 };

/**
 * Extra black bands, beyond the safe-area insets, that cut the app down to a shorter phone's height
 * (see S.simScreen) and centre it on the physical screen. Zero on web, where the viewport sets the size.
 */
export function useLetterbox() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  if (Platform.OS === 'web' || !S.simScreen) return NO_LETTERBOX;
  const black = height - (S.simScreen - S.statusBar - S.navBar);
  if (black <= insets.top + insets.bottom) return NO_LETTERBOX;
  // Split the black evenly, but never let either band be thinner than its inset.
  const top = Math.min(Math.max(insets.top, Math.round(black / 2)), black - insets.bottom);
  return { top: top - insets.top, bottom: black - top - insets.bottom };
}

export function Screen({ children, bg = C.pageBg }: { children: React.ReactNode; bg?: string }) {
  const insets = useSafeAreaInsets();
  const letterbox = useLetterbox();
  const web = Platform.OS === 'web';
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      {web ? <WebStatusBar /> : <View style={{ height: insets.top + letterbox.top, backgroundColor: C.black }} />}
      <View style={{ flex: 1, paddingLeft: insets.left, paddingRight: insets.right }}>{children}</View>
      {web ? <WebNavBar /> : <View style={{ height: insets.bottom + letterbox.bottom, backgroundColor: C.black }} />}
    </View>
  );
}

/** Top offset of the area below the action bar, for anchoring popups. */
export function useChromeTop() {
  const insets = useSafeAreaInsets();
  const letterbox = useLetterbox();
  return (Platform.OS === 'web' ? S.statusBar : insets.top + letterbox.top) + S.actionBar;
}

// ---------------------------------------------------------------------------
// Action bar

export type BarVariant = 'apps' | 'neutral';
const BAR = {
  apps: { bg: C.actionBarApps, edge: '#7F9030', dots: true },
  neutral: { bg: C.actionBarNeutral, edge: '#565656', dots: true },
} as const;

/** Holo's action bar was not flat: it carried a fine dot texture on a 2dp lattice. Tiled from a 48x12pt transparent PNG whose mask was measured from a Play Store 4.0 screenshot. */
const BAR_DOTS = require('../../assets/bar-dots.png');

export interface BarAction {
  icon: IconName;
  label: string;
  onPress: (anchor: { x: number; y: number }) => void;
}

export function ActionBar({
  title,
  variant = 'apps',
  showUp = true,
  actions = [],
  children,
}: {
  title?: string;
  variant?: BarVariant;
  showUp?: boolean;
  actions?: BarAction[];
  /** Replaces the title (used by the search field). */
  children?: React.ReactNode;
}) {
  const bar = BAR[variant];
  const up = (
    <View style={styles.barUp}>
      <Icon name="chevron-left" size={18} color="rgba(255,255,255,0.75)" style={{ marginLeft: -3, marginRight: -4, opacity: showUp ? 1 : 0 }} />
      <Icon name="shopping" size={28} color={C.white} />
    </View>
  );
  return (
    <View style={{ zIndex: 2 }}>
      <View style={[styles.bar, { backgroundColor: bar.bg, borderBottomColor: bar.edge }]}>
        {bar.dots ? <Image source={BAR_DOTS} resizeMode="repeat" style={styles.barDots} /> : null}
        {showUp ? (
          <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityLabel="Navigate up" style={styles.barUpTap}>
            {up}
          </Tap>
        ) : (
          <View style={styles.barUpTap}>{up}</View>
        )}
        {children ?? (
          <Text numberOfLines={1} style={styles.barTitle}>
            {title ?? BRAND}
          </Text>
        )}
        {actions.map((a) => (
          <BarButton key={a.label} action={a} />
        ))}
      </View>
      <View pointerEvents="none" style={styles.barShadow}>
        <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.26)' }} />
        <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.11)' }} />
        <View style={{ height: 1, backgroundColor: 'rgba(0,0,0,0.05)' }} />
      </View>
    </View>
  );
}

function BarButton({ action }: { action: BarAction }) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  return (
    <Tap
      accessibilityLabel={action.label}
      style={styles.barBtn}
      onPress={() => {
        if (ref.current) ref.current.measureInWindow((x, y, w) => action.onPress({ x: x + w - 2, y: y + 2 }));
        else action.onPress({ x: 0, y: 0 });
      }}>
      <View ref={ref} collapsable={false} style={styles.barBtnInner}>
        {action.icon === 'dots-vertical' ? <OverflowDots size={26} color={C.white} /> : <Icon name={action.icon} size={27} color={C.white} />}
      </View>
    </Tap>
  );
}

// ---------------------------------------------------------------------------
// Small pieces

export function Stars({ rating, size = 11, on = C.starOn, off = C.starOff, gap = 0 }: { rating: number; size?: number; on?: string; off?: string; gap?: number }) {
  return (
    <View style={{ flexDirection: 'row' }} accessibilityLabel={`Rated ${rating.toFixed(1)} stars out of five`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        // Snap to whole and half stars, the way the store drew them.
        const f = fill >= 0.75 ? 1 : fill >= 0.25 ? 0.5 : 0;
        return (
          <View key={i} style={{ width: size, height: size, marginRight: gap }}>
            <Icon name="star" size={size} color={off} style={styles.star} />
            {f > 0 ? (
              <View style={{ position: 'absolute', left: 0, top: 0, width: size * f, height: size, overflow: 'hidden' }}>
                <Icon name="star" size={size} color={on} style={styles.star} />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function AppIcon({ app, size }: { app: Pick<App, 'glyph' | 'color'>; size: number }) {
  const inner = Math.round(size * 0.88);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: inner, height: inner, borderRadius: inner * 0.19, backgroundColor: app.color, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '50%', backgroundColor: 'rgba(255,255,255,0.10)' }} />
        <Icon name={app.glyph as IconName} size={Math.round(inner * 0.58)} color={C.white} />
      </View>
    </View>
  );
}

export function VerifiedBadge({ size = 11 }: { size?: number }) {
  return <Icon name="check-decagram" size={size} color={C.badgeBlue} style={{ marginLeft: 5 }} />;
}

export function Chip({ label, onPress, big, style }: { label: string; onPress?: () => void; big?: boolean; style?: StyleProp<ViewStyle> }) {
  const body = (
    <View style={[big ? styles.chipBig : styles.chip, style]}>
      <Text style={big ? styles.chipBigText : styles.chipText}>{label}</Text>
    </View>
  );
  return onPress ? (
    <Tap onPress={onPress} accessibilityRole="button">
      {body}
    </Tap>
  ) : (
    body
  );
}

export function SectionHeader({ title, right, style }: { title: string; right?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.section, style]}>
      <Text style={styles.sectionText} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

export function HoloButton({
  label,
  onPress,
  variant = 'accent',
  style,
  textStyle,
}: {
  label: string;
  onPress: () => void;
  variant?: 'accent' | 'dark';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" style={[styles.holoBtn, { backgroundColor: variant === 'accent' ? C.accent : C.darkButton }, style]}>
      <Text style={[styles.holoBtnText, textStyle]}>{label}</Text>
    </Tap>
  );
}

export function Checkbox({ checked, color = C.holoBlue, box = '#8A8A8A', size = 18 }: { checked: boolean; color?: string; box?: string; size?: number }) {
  return (
    <View style={{ width: size + 6, height: size + 6, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size, height: size, borderWidth: 1.5, borderColor: box }} />
      {checked ? <Icon name="check-bold" size={size + 5} color={color} style={{ position: 'absolute', left: 2, top: -3 }} /> : null}
    </View>
  );
}

/** progress < 0 means indeterminate. */
export function ProgressBar({ progress, height = 4, style }: { progress: number; height?: number; style?: StyleProp<ViewStyle> }) {
  const [anim] = useState(() => new Animated.Value(0));
  const [w, setW] = useState(0);
  const indeterminate = progress < 0;
  useEffect(() => {
    if (!indeterminate) return;
    const loop = Animated.loop(Animated.timing(anim, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    loop.start();
    return () => loop.stop();
  }, [indeterminate, anim]);
  const seg = 28;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ height, overflow: 'hidden', backgroundColor: indeterminate ? 'transparent' : '#C9C9C9' }, style]}>
      {indeterminate ? (
        <Animated.View style={{ flexDirection: 'row', width: w + seg * 2, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-seg, 0] }) }] }}>
          {Array.from({ length: Math.ceil((w + seg * 2) / seg) }).map((_, i) => (
            <View key={i} style={{ width: seg - 5, height, marginRight: 5, backgroundColor: C.holoBlue }} />
          ))}
        </Animated.View>
      ) : (
        <View style={{ width: `${Math.round(progress * 100)}%`, height, backgroundColor: C.holoBlue }} />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Dialogs

export function HoloDialog({
  visible,
  onClose,
  title,
  subtitle,
  children,
  action,
  buttons,
  branded = true,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
  /** Store-style footer: brand at left, one accent button at right. */
  action?: { label: string; onPress: () => void };
  /** Plain Holo footer: equal flat buttons split by hairlines. */
  buttons?: { label: string; onPress: () => void }[];
  branded?: boolean;
}) {
  // Keeps the dialog centred in the visible part of the screen, between the letterbox bands.
  const letterbox = useLetterbox();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.scrim, { paddingTop: 40 + letterbox.top, paddingBottom: 40 + letterbox.bottom }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close dialog" />
        <View style={styles.dialog}>
          {title ? (
            <View style={styles.dialogTitleWrap}>
              <Text style={styles.dialogTitle}>{title}</Text>
              {subtitle ? <Text style={styles.dialogSubtitle}>{subtitle}</Text> : null}
            </View>
          ) : null}
          {children}
          {action || (branded && !buttons) ? (
            <View style={styles.dialogFooter}>
              <Icon name="shopping" size={22} color="#9A9A9A" />
              <Text style={styles.dialogBrand}>{BRAND}</Text>
              <View style={{ flex: 1 }} />
              {action ? (
                <Tap onPress={action.onPress} accessibilityRole="button" style={styles.dialogAction}>
                  <Text style={styles.dialogActionText}>{action.label}</Text>
                </Tap>
              ) : null}
            </View>
          ) : null}
          {buttons ? (
            <View style={styles.dialogButtons}>
              {buttons.map((b, i) => (
                <Tap key={b.label} onPress={b.onPress} accessibilityRole="button" style={[styles.dialogFlatBtn, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: '#C8C8C8' }]}>
                  <Text style={styles.dialogFlatText}>{b.label}</Text>
                </Tap>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

/** Collapsible body copy with the little chevron at the bottom right. */
export function Expandable({ text, lines = 5, style }: { text: string; lines?: number; style?: StyleProp<TextStyle> }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityLabel={open ? 'Show less' : 'Show more'}>
      <Text numberOfLines={open ? undefined : lines} style={[styles.body, style]}>
        {text}
      </Text>
      <Icon name={open ? 'chevron-up' : 'chevron-down'} size={22} color="#8A8A8A" style={{ alignSelf: 'flex-end', marginRight: 2, marginTop: -2 }} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  webStatus: { height: S.statusBar, backgroundColor: C.black, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6 },
  webClock: { color: C.holoBlue, fontFamily: F.regular, fontSize: 16, marginLeft: 5 },
  webNav: { height: S.navBar, backgroundColor: C.black, flexDirection: 'row', justifyContent: 'center' },
  webNavBtn: { width: 96, alignItems: 'center', justifyContent: 'center' },

  bar: { height: S.actionBar, flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 2 },
  barDots: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  barUpTap: { justifyContent: 'center', paddingRight: 6 },
  barUp: { flexDirection: 'row', alignItems: 'center', paddingLeft: 3 },
  barTitle: { flex: 1, alignSelf: 'center', color: C.white, fontFamily: F.regular, fontSize: 18, marginLeft: 2 },
  barBtn: { width: 56, alignItems: 'center', justifyContent: 'center' },
  barBtnInner: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center' },
  barShadow: { position: 'absolute', left: 0, right: 0, bottom: -3, height: 3 },

  star: { position: 'absolute', left: 0, top: 0 },
  chip: { backgroundColor: C.accent, paddingHorizontal: 5, height: 17, justifyContent: 'center' },
  chipText: { color: C.white, fontFamily: F.medium, fontSize: 11.5, letterSpacing: 0.2 },
  chipBig: { backgroundColor: C.accent, paddingHorizontal: 8, height: 23, justifyContent: 'center' },
  chipBigText: { color: C.white, fontFamily: F.regular, fontSize: 14 },
  section: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, paddingRight: 16 },
  sectionText: { flex: 1, color: C.heading, fontFamily: F.lightItalic, fontSize: 20 },
  holoBtn: { height: 32, alignItems: 'center', justifyContent: 'center' },
  holoBtnText: { color: C.white, fontFamily: F.regular, fontSize: 16 },
  body: { color: C.textSecondary, fontFamily: F.regular, fontSize: 15, lineHeight: 22 },

  scrim: { flex: 1, backgroundColor: C.scrim, justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 40 },
  dialog: { backgroundColor: C.white, maxWidth: 520, width: '100%', alignSelf: 'center', maxHeight: '100%' },
  dialogTitleWrap: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#DADADA' },
  dialogTitle: { color: C.textPrimary, fontFamily: F.light, fontSize: 20 },
  dialogSubtitle: { color: C.textSecondary, fontFamily: F.regular, fontSize: 13, marginTop: 2 },
  dialogFooter: { height: 50, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 16, backgroundColor: '#F2F2F2' },
  dialogBrand: { color: '#8A8A8A', fontFamily: F.regular, fontSize: 14, marginLeft: 6 },
  dialogAction: { backgroundColor: C.accent, paddingHorizontal: 16, height: 25, justifyContent: 'center' },
  dialogActionText: { color: C.white, fontFamily: F.bold, fontSize: 13 },
  dialogButtons: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#C8C8C8' },
  dialogFlatBtn: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' },
  dialogFlatText: { color: C.textPrimary, fontFamily: F.regular, fontSize: 15 },
});
