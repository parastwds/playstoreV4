import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { C, F } from '@/theme';

import { Tap, useLetterbox } from './ui';

export interface MenuItem {
  label: string;
  onPress: () => void;
}
interface Overlays {
  /** Opens a Holo popup menu whose top-right corner sits at the anchor. */
  showMenu: (anchor: { x: number; y: number }, items: MenuItem[]) => void;
  toast: (message: string) => void;
}

const Ctx = createContext<Overlays | null>(null);
const MENU_W = 198;
const ITEM_H = 48;

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const letterbox = useLetterbox();
  const [menu, setMenu] = useState<{ anchor: { x: number; y: number }; items: MenuItem[] } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fade] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showMenu = useCallback((anchor: { x: number; y: number }, items: MenuItem[]) => setMenu({ anchor, items }), []);
  const toast = useCallback(
    (msg: string) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(msg);
      const native = Platform.OS !== 'web';
      Animated.timing(fade, { toValue: 1, duration: 150, useNativeDriver: native }).start();
      timer.current = setTimeout(() => {
        Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: native }).start(() => setMessage(null));
      }, 2000);
    },
    [fade],
  );
  const value = useMemo(() => ({ showMenu, toast }), [showMenu, toast]);

  const menuH = (menu?.items.length ?? 0) * ITEM_H;
  const left = menu ? Math.max(8, Math.min(menu.anchor.x - MENU_W, width - MENU_W - 4)) : 0;
  const top = menu ? Math.max(8 + letterbox.top, Math.min(menu.anchor.y, height - letterbox.bottom - menuH - 56)) : 0;

  return (
    <Ctx.Provider value={value}>
      {children}
      <Modal visible={!!menu} transparent animationType="fade" onRequestClose={() => setMenu(null)} statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(null)} accessibilityLabel="Close menu" />
        {menu ? (
          <View style={[styles.menu, { left, top }]}>
            {menu.items.map((it) => (
              <Tap
                key={it.label}
                accessibilityRole="menuitem"
                style={styles.menuItem}
                onPress={() => {
                  setMenu(null);
                  it.onPress();
                }}>
                <Text style={styles.menuText}>{it.label}</Text>
              </Tap>
            ))}
          </View>
        ) : null}
      </Modal>
      {message ? (
        <Animated.View pointerEvents="none" style={[styles.toastWrap, { opacity: fade, bottom: 96 + letterbox.bottom }]}>
          <View style={styles.toast}>
            <Text style={styles.toastText}>{message}</Text>
          </View>
        </Animated.View>
      ) : null}
    </Ctx.Provider>
  );
}

export function useOverlays() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOverlays must be used inside OverlayProvider');
  return v;
}

const styles = StyleSheet.create({
  menu: {
    position: 'absolute',
    width: MENU_W,
    backgroundColor: C.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#BDBDBD',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  menuItem: { height: ITEM_H, justifyContent: 'center', paddingHorizontal: 16 },
  menuText: { color: C.black, fontFamily: F.regular, fontSize: 16 },
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 96, alignItems: 'center' },
  toast: { backgroundColor: 'rgba(40,40,40,0.94)', borderRadius: 3, paddingHorizontal: 14, paddingVertical: 9, maxWidth: '86%' },
  toastText: { color: C.white, fontFamily: F.regular, fontSize: 14 },
});
