import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';

import { getApp } from '@/data/catalog';

export type InstallState = 'none' | 'downloading' | 'installing' | 'installed';
export interface InstallEntry {
  state: InstallState;
  progress: number; // 0..1 while downloading
  hasUpdate?: boolean;
  autoUpdate: boolean;
}
export interface Settings {
  notifications: boolean;
  autoUpdate: 'never' | 'any' | 'wifi';
  autoAddWidgets: boolean;
  contentFilter: string[];
  password: boolean;
}
export interface MyReview {
  stars: number;
  title: string;
  body: string;
}
export type ChartLayout = 'list' | 'grid';
export interface AppState {
  hydrated: boolean;
  installs: Record<string, InstallEntry>;
  purchased: string[];
  library: string[];
  wishlist: string[];
  myReviews: Record<string, MyReview>;
  searchHistory: string[];
  welcomeDismissed: boolean;
  /** How the chart tabs (Top Paid, Top Free, ...) lay out their apps; switched from the overflow menu. */
  chartLayout: ChartLayout;
  settings: Settings;
}

const installed = (hasUpdate = false): InstallEntry => ({ state: 'installed', progress: 1, hasUpdate, autoUpdate: true });

const SEED: AppState = {
  hydrated: false,
  installs: {
    daybook: installed(true),
    skymail: installed(true),
    inkwell: installed(),
    batteryring: installed(),
    pinpoint: installed(),
    keyflow: installed(),
    widgetry: installed(),
    tilejam: installed(),
  },
  purchased: ['keyflow', 'widgetry'],
  library: ['inkwell', 'batteryring', 'filecaddy', 'tablebook', 'podnest', 'daybook', 'skymail', 'pinpoint', 'keyflow', 'widgetry', 'tilejam'],
  wishlist: [],
  myReviews: {},
  searchHistory: [],
  welcomeDismissed: false,
  chartLayout: 'list',
  settings: {
    notifications: true,
    autoUpdate: 'wifi',
    autoAddWidgets: false,
    contentFilter: ['Everyone', 'Low maturity', 'Medium maturity', 'High maturity'],
    password: true,
  },
};

type Action =
  | { type: 'hydrate'; state: Partial<AppState> }
  | { type: 'install/start'; id: string }
  | { type: 'install/progress'; id: string; progress: number }
  | { type: 'install/installing'; id: string }
  | { type: 'install/done'; id: string }
  | { type: 'install/cancel'; id: string }
  | { type: 'uninstall'; id: string }
  | { type: 'purchase'; id: string }
  | { type: 'library/remove'; id: string }
  | { type: 'wishlist/toggle'; id: string }
  | { type: 'autoUpdate/toggle'; id: string }
  | { type: 'review'; id: string; review: MyReview }
  | { type: 'search/add'; query: string }
  | { type: 'search/clear' }
  | { type: 'welcome/dismiss' }
  | { type: 'chartLayout'; layout: ChartLayout }
  | { type: 'settings'; patch: Partial<Settings> };

const uniq = (xs: string[]) => Array.from(new Set(xs));

function reducer(state: AppState, a: Action): AppState {
  switch (a.type) {
    case 'hydrate':
      return { ...state, ...a.state, hydrated: true };
    case 'install/start': {
      const prev = state.installs[a.id];
      return {
        ...state,
        installs: { ...state.installs, [a.id]: { state: 'downloading', progress: 0, hasUpdate: prev?.hasUpdate, autoUpdate: prev?.autoUpdate ?? true } },
        library: uniq([a.id, ...state.library]),
      };
    }
    case 'install/progress': {
      const cur = state.installs[a.id];
      if (!cur || cur.state !== 'downloading') return state;
      return { ...state, installs: { ...state.installs, [a.id]: { ...cur, progress: a.progress } } };
    }
    case 'install/installing': {
      const cur = state.installs[a.id];
      if (!cur) return state;
      return { ...state, installs: { ...state.installs, [a.id]: { ...cur, state: 'installing', progress: 1 } } };
    }
    case 'install/done': {
      const cur = state.installs[a.id];
      if (!cur) return state;
      return { ...state, installs: { ...state.installs, [a.id]: { ...cur, state: 'installed', progress: 1, hasUpdate: false } } };
    }
    case 'install/cancel': {
      const cur = state.installs[a.id];
      if (!cur) return state;
      const installs = { ...state.installs };
      // Cancelling an update leaves the old version installed.
      if (cur.hasUpdate) installs[a.id] = { ...cur, state: 'installed', progress: 1 };
      else delete installs[a.id];
      return { ...state, installs };
    }
    case 'uninstall': {
      const installs = { ...state.installs };
      delete installs[a.id];
      return { ...state, installs };
    }
    case 'purchase':
      return { ...state, purchased: uniq([...state.purchased, a.id]), library: uniq([a.id, ...state.library]), wishlist: state.wishlist.filter((x) => x !== a.id) };
    case 'library/remove':
      return { ...state, library: state.library.filter((x) => x !== a.id) };
    case 'wishlist/toggle':
      return { ...state, wishlist: state.wishlist.includes(a.id) ? state.wishlist.filter((x) => x !== a.id) : [...state.wishlist, a.id] };
    case 'autoUpdate/toggle': {
      const cur = state.installs[a.id];
      if (!cur) return state;
      return { ...state, installs: { ...state.installs, [a.id]: { ...cur, autoUpdate: !cur.autoUpdate } } };
    }
    case 'review':
      return { ...state, myReviews: { ...state.myReviews, [a.id]: a.review } };
    case 'search/add':
      return { ...state, searchHistory: uniq([a.query, ...state.searchHistory]).slice(0, 12) };
    case 'search/clear':
      return { ...state, searchHistory: [] };
    case 'welcome/dismiss':
      return { ...state, welcomeDismissed: true };
    case 'chartLayout':
      return { ...state, chartLayout: a.layout };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...a.patch } };
  }
}

interface Store {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  /** Simulated download then install. Keeps running if the screen that started it goes away. */
  startInstall: (id: string) => void;
  cancelInstall: (id: string) => void;
  updateAll: () => void;
}

const Ctx = createContext<Store | null>(null);
const KEY = 'ps4/state/v1';
const DOWNLOAD_MS = 3200;
const INSTALL_MS = 1100;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, SEED);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>[]>>({});
  const queue = useRef<string[]>([]);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive) return;
        const saved = raw ? (JSON.parse(raw) as Partial<AppState>) : {};
        // Anything caught mid-download when the app closed goes back to its resting state.
        if (saved.installs) {
          for (const id of Object.keys(saved.installs)) {
            const e = saved.installs[id];
            if (e.state === 'installed') continue;
            if (e.hasUpdate) saved.installs[id] = { ...e, state: 'installed', progress: 1 };
            else delete saved.installs[id];
          }
        }
        dispatch({ type: 'hydrate', state: saved });
      })
      .catch(() => dispatch({ type: 'hydrate', state: {} }));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _hydrated, ...rest } = state;
    AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
  }, [state]);

  const clearTimers = useCallback((id: string) => {
    (timers.current[id] ?? []).forEach(clearTimeout);
    delete timers.current[id];
  }, []);

  const startInstall = useCallback(
    (id: string) => {
      if (!getApp(id)) return;
      clearTimers(id);
      dispatch({ type: 'install/start', id });
      const ts: ReturnType<typeof setTimeout>[] = [];
      const steps = 16;
      // A short indeterminate phase first, like the real thing waiting on the server.
      const lead = 500;
      for (let i = 1; i <= steps; i++) {
        ts.push(setTimeout(() => dispatch({ type: 'install/progress', id, progress: i / steps }), lead + (DOWNLOAD_MS * i) / steps));
      }
      ts.push(setTimeout(() => dispatch({ type: 'install/installing', id }), lead + DOWNLOAD_MS + 80));
      ts.push(
        setTimeout(() => {
          dispatch({ type: 'install/done', id });
          delete timers.current[id];
        }, lead + DOWNLOAD_MS + INSTALL_MS),
      );
      timers.current[id] = ts;
    },
    [clearTimers],
  );

  const cancelInstall = useCallback(
    (id: string) => {
      clearTimers(id);
      dispatch({ type: 'install/cancel', id });
    },
    [clearTimers],
  );

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  // "Update all" works through its queue one app at a time.
  useEffect(() => {
    if (queue.current.length === 0) return;
    const anyBusy = Object.values(state.installs).some((e) => e.state === 'downloading' || e.state === 'installing');
    if (anyBusy) return;
    const next = queue.current.shift();
    if (next) startInstall(next);
  }, [state.installs, startInstall]);
  const updateAll = useCallback(() => {
    const ids = Object.keys(stateRef.current.installs).filter((id) => {
      const e = stateRef.current.installs[id];
      return e.state === 'installed' && e.hasUpdate;
    });
    if (ids.length === 0) return;
    queue.current = ids.slice(1);
    startInstall(ids[0]);
  }, [startInstall]);

  useEffect(() => {
    const all = timers.current;
    return () => Object.values(all).forEach((ts) => ts.forEach(clearTimeout));
  }, []);

  const value = useMemo(() => ({ state, dispatch, startInstall, cancelInstall, updateAll }), [state, startInstall, cancelInstall, updateAll]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export type StatusKind = 'free' | 'price' | 'installed' | 'purchased' | 'update' | 'busy';
/** What the bottom-right label of a card should say for this app. */
export function statusOf(state: AppState, id: string): { kind: StatusKind; label: string; progress?: number } {
  const app = getApp(id);
  const e = state.installs[id];
  if (e?.state === 'downloading' || e?.state === 'installing') return { kind: 'busy', label: '', progress: e.state === 'installing' ? -1 : e.progress };
  if (e?.state === 'installed') return e.hasUpdate ? { kind: 'update', label: 'UPDATE' } : { kind: 'installed', label: 'INSTALLED' };
  if (!app) return { kind: 'free', label: 'FREE' };
  if (app.price > 0) return state.purchased.includes(id) ? { kind: 'purchased', label: 'PURCHASED' } : { kind: 'price', label: `$${app.price.toFixed(2)}` };
  return { kind: 'free', label: 'FREE' };
}
