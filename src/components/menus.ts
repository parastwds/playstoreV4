import { router } from 'expo-router';

import { useStore } from '@/state/store';

import type { MenuItem } from './overlays';
import type { BarAction } from './ui';

type ShowMenu = (anchor: { x: number; y: number }, items: MenuItem[]) => void;

export const searchAction = (): BarAction => ({ icon: 'magnify', label: 'Search', onPress: () => router.push('/search') });

export const overflowAction = (showMenu: ShowMenu, items: MenuItem[]): BarAction => ({
  icon: 'dots-vertical',
  label: 'More options',
  onPress: (anchor) => showMenu(anchor, items),
});

/** Overflow item that flips the chart tabs between the ranked list and the three-across grid. */
export function useChartLayoutItem(): MenuItem {
  const { state, dispatch } = useStore();
  const grid = state.chartLayout === 'grid';
  return { label: grid ? 'List view' : 'Grid view', onPress: () => dispatch({ type: 'chartLayout', layout: grid ? 'list' : 'grid' }) };
}

export const storeMenu = (): MenuItem[] => [
  { label: 'My Apps', onPress: () => router.push('/my-apps') },
  { label: 'Settings', onPress: () => router.push('/settings') },
];
