import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from 'react-native';

import { C, F, S } from '@/theme';

import { Tap } from './ui';

export interface TabDef {
  key: string;
  label: string;
  render: () => React.ReactNode;
}

/** Holo scrolling tab strip on top of a swipeable pager. */
export function TabbedPager({ tabs, initial = 0, accent = C.accent, accentEdge = '#97AD31' }: { tabs: TabDef[]; initial?: number; accent?: string; accentEdge?: string }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(initial);
  const [visited, setVisited] = useState(() => new Set([initial]));
  const [layouts, setLayouts] = useState<({ x: number; w: number } | undefined)[]>([]);
  const [scrollX] = useState(() => new Animated.Value(0));
  const pager = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const strip = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const indexRef = useRef(initial);

  const select = useCallback((i: number) => {
    if (i === indexRef.current) return;
    indexRef.current = i;
    setIndex(i);
    setVisited((v) => (v.has(i) ? v : new Set(v).add(i)));
  }, []);

  const onPagerLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w && w !== width) setWidth(w);
  };

  // Keep the pager on the current page when the width first arrives or the device rotates.
  useEffect(() => {
    if (!width) return;
    scrollX.setValue(indexRef.current * width);
    const id = setTimeout(() => pager.current?.scrollTo({ x: indexRef.current * width, animated: false }), 0);
    return () => clearTimeout(id);
  }, [width, scrollX]);

  // Bring the selected label toward the middle of the strip.
  useEffect(() => {
    const l = layouts[index];
    if (!l || !width) return;
    strip.current?.scrollTo({ x: Math.max(0, l.x + l.w / 2 - width / 2), animated: true });
  }, [index, layouts, width]);

  const ready = width > 0 && tabs.every((_, i) => layouts[i]);
  const indicator = useMemo(() => {
    if (!ready || tabs.length < 2) return null;
    const input = tabs.map((_, i) => i * width);
    return {
      left: scrollX.interpolate({ inputRange: input, outputRange: tabs.map((_, i) => layouts[i]!.x), extrapolate: 'clamp' }),
      width: scrollX.interpolate({ inputRange: input, outputRange: tabs.map((_, i) => layouts[i]!.w), extrapolate: 'clamp' }),
    };
  }, [ready, tabs, width, layouts, scrollX]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      scrollX.setValue(x);
      if (width) select(Math.max(0, Math.min(tabs.length - 1, Math.round(x / width))));
    },
    [scrollX, width, select, tabs.length],
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.strip}>
        <View pointerEvents="none" style={styles.baseline} />
        <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} bounces={false} overScrollMode="never">
          <View style={{ flexDirection: 'row' }}>
            {tabs.map((t, i) => (
              <Tap
                key={t.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: i === index }}
                onLayout={(e: LayoutChangeEvent) => {
                  const { x, width: w } = e.nativeEvent.layout;
                  setLayouts((prev) => {
                    if (prev[i]?.x === x && prev[i]?.w === w) return prev;
                    const next = prev.slice();
                    next[i] = { x, w };
                    return next;
                  });
                }}
                onPress={() => {
                  select(i);
                  pager.current?.scrollTo({ x: i * width, animated: true });
                }}
                style={styles.tab}>
                <Text style={styles.tabText}>{t.label}</Text>
                {i < tabs.length - 1 ? <View style={styles.tabDivider} /> : null}
              </Tap>
            ))}
            {indicator ? (
              <Animated.View pointerEvents="none" style={[styles.indicator, { left: indicator.left, width: indicator.width }]}>
                <View style={{ height: 6, backgroundColor: accent }} />
                <View style={{ height: 2, backgroundColor: accentEdge }} />
              </Animated.View>
            ) : null}
          </View>
        </ScrollView>
      </View>
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        scrollEventThrottle={16}
        onScroll={onScroll}
        onLayout={onPagerLayout}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1 }}>
        {tabs.map((t, i) => (
          <View key={t.key} style={{ width: width || undefined, flex: width ? undefined : 1 }}>
            {width && visited.has(i) ? t.render() : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { height: S.tabStrip, backgroundColor: '#EAEAEA' },
  tab: { height: S.tabStrip, paddingHorizontal: 25, justifyContent: 'center', paddingBottom: 3 },
  tabText: { color: C.tabText, fontFamily: F.bold, fontSize: 12 },
  tabDivider: { position: 'absolute', right: 0, top: 13, bottom: 15, width: StyleSheet.hairlineWidth * 2, backgroundColor: C.tabDivider },
  baseline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, backgroundColor: '#C8C8C8' },
  indicator: { position: 'absolute', bottom: 0, height: 8 },
});
