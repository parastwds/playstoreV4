// Design tokens sampled from the 768x1280 reference screenshots (px / 2 = dp).
export const BRAND = 'Play Store';
export const ACCOUNT = 'you@example.com';
export const BALANCE = '$19.70';

export const C = {
  actionBarApps: '#96AA39',
  actionBarNeutral: '#666666',
  accent: '#B2CB39',
  accentText: '#96AA39',
  pageBg: '#E5E5E5',
  tabBarBg: '#E7E7E7',
  tabText: '#505050',
  tabDivider: '#D0D0D0',
  card: '#FFFFFF',
  cardShadow: '#C8C8C8',
  textPrimary: '#333333',
  textSecondary: '#777777',
  textTertiary: '#AAAAAA',
  textMeta: '#868686',
  heading: '#555555',
  badgeBlue: '#45B5C9',
  holoBlue: '#33B5E5',
  starOn: '#8A8A8A',
  starOff: '#D3D3D3',
  darkButton: '#777777',
  divider: '#D8D8D8',
  settingsBg: '#171B1E',
  settingsDivider: '#343639',
  settingsSection: '#8A8A8A',
  settingsCheck: '#44BBE7',
  black: '#000000',
  white: '#FFFFFF',
  pressed: 'rgba(51,181,229,0.4)',
  scrim: 'rgba(0,0,0,0.6)',
} as const;

export const F = {
  light: 'Roboto_300Light',
  lightItalic: 'Roboto_300Light_Italic',
  regular: 'Roboto_400Regular',
  medium: 'Roboto_500Medium',
  bold: 'Roboto_700Bold',
} as const;

export const S = {
  statusBar: 25,
  actionBar: 58,
  tabStrip: 52,
  navBar: 48,
  gap: 4,
  /**
   * Height in dp of the phone being imitated, status and navigation bars included (the reference
   * screenshots are 640). On a taller device the app is cut down to this, centred, with black above
   * and below. Set to 0 to use the whole screen.
   */
  simScreen: 760,
} as const;

export const money = (n: number) => `$${n.toFixed(2)}`;
export const withCommas = (n: number) => n.toLocaleString('en-US');
