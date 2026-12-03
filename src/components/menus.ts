import { router } from 'expo-router';

import type { MenuItem } from './overlays';
import type { BarAction } from './ui';

type ShowMenu = (anchor: { x: number; y: number }, items: MenuItem[]) => void;

export const searchAction = (): BarAction => ({ icon: 'magnify', label: 'Search', onPress: () => router.push('/search') });

export const overflowAction = (showMenu: ShowMenu, items: MenuItem[]): BarAction => ({
  icon: 'dots-vertical',
  label: 'More options',
  onPress: (anchor) => showMenu(anchor, items),
});

export const storeMenu = (): MenuItem[] => [
  { label: 'My Apps', onPress: () => router.push('/my-apps') },
  { label: 'Settings', onPress: () => router.push('/settings') },
];
