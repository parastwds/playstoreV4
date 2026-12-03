# Play Store 4.0 (2013) UI Recreation: Build Spec

This Expo app recreates the **look and behavior of the Android Play Store app, version 4.0 (2013, Holo design)**.
**Scope: Apps and Games only.** Leave out Movies & TV, Music, Books and Magazines completely.

It is a UI study: there is no backend, all data is fake and local, and nothing is downloaded or paid for.

---

## 0. Ground rules (read first)

1. **Read `AGENTS.md`** in this folder. In short:
   - This is **Expo SDK 58** (`expo ~58.1.1`, React Native 0.88, React 19.3). Do not trust APIs from memory. Check `https://docs.expo.dev/versions/v58.0.0/` and `https://docs.expo.dev/llms.txt`.
   - Use **Expo Router** with routes in `src/app/`. Keep components and data outside `src/app/`.
   - Add packages with `npx expo install <pkg>`, never `npm install <pkg>`.
   - Before you finish, run `npx tsc --noEmit` and `npx expo lint`.
2. **Reference screenshots** are in `reference/`. Each is 768×1280 px from an xhdpi phone, so **divide pixel sizes by 2 to get dp**. Open them and match them closely. They are git-ignored on purpose (third-party images). Use them only to look at, never bundle or import them.
3. **No real brands or third-party art:**
   - Don't use the Google Play logo or the "Google Play" wordmark. Use a white shopping-bag glyph (`MaterialCommunityIcons` `shopping`) and the title **"Play Store"**.
   - The screenshots show real apps (Gmail, Angry Birds, Minecraft and others). **Don't copy their names, icons or characters.** Use the fictional catalog in §7. Draw icons in code: a colored rounded square with a vector glyph.
   - Leave out the Google+ "+1" row on the app page.
   - The payment dialogs are visual only. No card-number fields and no real payment data.
4. Phone, portrait, is the main target. It must also run on **web** (`npx expo start --web`) at a 384×640 viewport, which matches the screenshots in dp, so it's easy to compare.

---

## 1. Project setup steps

The project was created with `create-expo-app --template blank-typescript`, and dependencies are installed. Do these:

1. Install routing and UI dependencies:
   ```bash
   npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-native-gesture-handler react-native-reanimated @expo/vector-icons @expo-google-fonts/roboto expo-font react-native-pager-view @react-native-async-storage/async-storage
   ```
   For web, `react-native-pager-view` doesn't work. Use a horizontal `FlatList` with `pagingEnabled` for the tab pager on every platform, or wrap it per platform.
2. Set `"main": "expo-router/entry"` in `package.json`, add `"scheme": "playstore4"` and the `expo-router` plugin in `app.json`, then delete `App.tsx` and `index.ts`. Follow the SDK 58 Expo Router install docs for the exact steps.
3. Load fonts in the root layout: **Roboto** 300 (Light), 300 Italic, 400, 500 and 700. Holo used Roboto everywhere. Section headings use **Roboto Light Italic**.
4. Use a `Stack` navigator with `headerShown: false`. Every screen draws its own Holo action bar (§3.1). On Android, the hardware back button must pop the stack.

### Folder layout

```
src/
  app/
    _layout.tsx              root Stack, fonts, providers
    index.tsx                Home
    store/[kind].tsx         Apps or Games store (kind = "apps" | "games")
    store/[kind]/editors-choice.tsx
    store/[kind]/staff-picks.tsx
    category/[kind]/[slug].tsx
    app/[id].tsx             App details
    app/[id]/reviews.tsx     All reviews
    my-apps.tsx
    search.tsx
    settings.tsx
  components/                ActionBar, TabStrip, ListCard, GridCard, FeatureCard, Stars,
                             AppIcon, HoloButton, HoloDialog, PopupMenu, SectionHeader,
                             Checkbox, ProgressBar, ScreenshotStrip, RatingHistogram, ...
  data/catalog.ts            fake apps, categories, reviews (§7)
  state/store.tsx            install/purchase/wishlist/settings state (context + AsyncStorage)
  theme.ts                   tokens from §2
```

---

## 2. Design tokens (sampled from the screenshots)

### Colors

| Token | Hex | Use |
|---|---|---|
| `actionBarApps` | `#96AA39` | Action bar for Apps, Games, App page and My Apps |
| `actionBarNeutral` | `#666666` | Action bar for Home, Search and Settings |
| `accent` | `#B2CB39` | Tab indicator, header rule on app page, Install/Accept/Buy button, "N RESULTS" and "MORE" chips |
| `accentText` | `#96AA39` | Category names, prices, FREE, INSTALLED, PURCHASED, UPDATE |
| `pageBg` | `#E5E5E5` | Background behind cards |
| `tabBarBg` | `#E7E7E7` | Tab strip background |
| `tabText` | `#505050` | Tab labels |
| `tabDivider` | `#D0D0D0` | Short vertical dividers between tab labels |
| `card` | `#FFFFFF` | Cards |
| `cardShadow` | `#C8C8C8` | 1dp bottom edge under cards (Holo cards had a flat bottom shadow, no blur) |
| `textPrimary` | `#333333` | Titles |
| `textSecondary` | `#777777` | Developer on app page, body copy |
| `textTertiary` | `#AAAAAA` | Developer on list and grid cards |
| `textMeta` | `#868686` | Date, size, downloads |
| `badgeBlue` | `#45B5C9` | Verified tick, EDITORS' CHOICE, TOP DEVELOPER |
| `holoBlue` | `#33B5E5` | Download progress, checkboxes, focused states |
| `starOn` | `#8A8A8A` | Filled stars on cards (cards use gray stars, not gold) |
| `starOff` | `#D3D3D3` | Empty stars |
| `darkButton` | `#777777` | Open / Uninstall buttons (white text) |
| `divider` | `#D8D8D8` | 1px row dividers on light screens |
| `settingsBg` | `#171B1E` | Settings background (Holo Dark) |
| `settingsDivider` | `#343639` | Settings dividers |
| `settingsSection` | `#8A8A8A` | Settings section headers |
| `settingsCheck` | `#44BBE7` | Settings checkboxes |
| `statusBar` | `#000000` | Status bar background (light content) |
| `dialogBg` | `#FFFFFF` | Dialogs, with a 60% black scrim behind them |

The real action bars had a faint diagonal "linen" texture. An optional, very subtle repeating texture overlay (around 4% opacity) is a nice touch. A flat color is acceptable.

### Sizes (dp)

| Element | Size |
|---|---|
| Status bar | 25 |
| Action bar | 48. Back caret `‹` (small, about 10dp wide), then a 32dp bag icon, 8dp gap, title 20sp Roboto 400 white. Right side: 48dp touch targets for search and overflow ⋮ (and share on the app page) |
| Tab strip | 45 tall. Labels 13sp Roboto 500 **UPPERCASE**, horizontally scrollable, 3dp `accent` underline under the selected tab, 1px vertical dividers about 20dp tall between labels |
| Page side padding | 4dp around cards, 4dp gap between cards |
| List card | about 77 tall. 64dp icon with 6dp padding, title 17sp, developer 14sp, stars 12dp. Status at bottom right 14sp UPPERCASE `accentText`. Overflow ⋮ at top right in `#AAAAAA` |
| Grid card | 3 columns on phone. Square icon area with padding, then price label 14sp `accentText` (`FREE`, `$4.99`), title 15sp at most 2 lines, stars row, overflow ⋮ to the right of the title |
| Category row | 48 tall. 18sp Roboto 500 UPPERCASE `accentText`, 1px `divider` underneath, 8dp left padding, no card |
| Section heading | 22sp **Roboto Light Italic**, color `#555555`, 16dp top / 8dp bottom margin |
| Holo buttons | Square corners or 2dp radius. 32dp tall in the app header. Text 15sp |

---

## 3. Shared components

### 3.1 ActionBar
Props: `title`, `variant` (`apps` | `neutral` | `dark`), `showUp`, `actions` (an array of `search` | `share` | `wishlist` | `overflow`).
- The up caret `‹` and the bag icon form **one touch target**, as in Holo. It navigates back.
- Overflow opens a **PopupMenu** anchored at the top right: white, 1dp shadow, items 48dp tall, 18sp `#000`.
  - Home overflow: *My Apps*, *Settings*, *Help*.
  - Store overflow: *My Apps*, *Settings*.
  - App page overflow: *Add to wishlist*, *Flag as inappropriate*.

### 3.2 TabStrip + pager
- Labels scroll horizontally. The selected tab is centered when possible.
- Swiping the pager moves the indicator, and tapping a label animates to that page.
- The indicator animates its x position and width (Reanimated).

### 3.3 Cards
- `ListCard` (ranked lists): the title is prefixed with the rank, as in `1. Name`. Under the developer line, show **either** the star row **or** a blue `EDITORS' CHOICE` badge (small book icon + 12sp text in `badgeBlue`).
- `GridCard`: as in §2.
- `FeatureCard` (Editors' Choice): full width minus 48dp side margins. A 16:9 banner image (generate it: a gradient plus a large glyph and tagline text), then name 18sp, developer, 2-line description in `textSecondary`, and a **price chip** at the top right of the text area (`accent` background, white 14sp `FREE`).
- Card overflow menu: *Add to wishlist* (or *Remove from wishlist*), then *Install* for free apps or *Buy* for paid ones. See `02-browsing/…20.53.10.png`.

### 3.4 Stars
- 5 small stars, 12dp on cards, `starOn` / `starOff`, and half stars are supported.
- App page "Rate & review" uses 5 large **outline** stars (28dp, `#C8C8C8`), and tapping one opens the review dialog.

### 3.5 Status label (bottom right of cards)
Shows one of: `FREE` | `$X.XX` | `INSTALLED` | `PURCHASED` | `UPDATE`, all in `accentText`. In the My Apps **ALL** tab, apps that aren't installed show an `✕` at the top right (remove from library) instead of ⋮.

### 3.6 HoloDialog
- White, square corners, 8dp margin from the screen edges, with a scrim behind.
- Title 22sp Roboto 400 `#333` with 16dp padding and a 1px divider under it.
- The footer is a row: at left, the small gray bag icon plus the text "Play Store" (instead of Google's logo); at right, an `accent` button with white 14sp UPPERCASE text.
- Generic confirm dialogs (Uninstall) use the Holo style instead: two equal flat buttons, *Cancel* and *OK*, separated by 1px dividers.

---

## 4. Screens

Each screen lists the reference screenshots to match.

### 4.1 Home: `src/app/index.tsx`
Ref: `01-home/…20.31.38.png` (action bar and empty background), plus the general 4.0 home layout.
- Neutral gray action bar with no up caret, the bag icon, "Play Store", search and overflow.
- A thin top band: `tabBarBg`, about 12dp, with a 1px `#C5C5C5` line under it (visible in the reference).
- **Category tiles:** two side-by-side white tiles, each about 48dp tall, with a green glyph and an uppercase label: **APPS** (`apps` glyph) and **GAMES** (`gamepad-variant` glyph). They open `/store/apps` and `/store/games`. *(In the real app there were six tiles. Only these two are in scope.)*
- **Welcome card** (dismissible, and the dismissal is remembered): bold title "We've changed a few things around here", a body line about the new design, and `GOT IT`. This mirrors the banner in the real 4.0 release.
- Then several sections. Each has an italic `SectionHeader` at left and a green `MORE` chip at right (`accent` background, white 12sp). Each shows **one row of 3 GridCards**: *Recommended for you*, *Top free games*, *Top paid apps*, *Staff picks*. `MORE` opens the matching store tab.
- Pull-to-refresh isn't needed. On first load, show the empty gray background for about 300ms, as in the reference, then fade the content in.

### 4.2 Store: `src/app/store/[kind].tsx`
Ref: `02-browsing/…20.26.05.png` (Categories), `…20.26.21.png` (Trending grid), `…20.53.10.png` (Top Paid list and popup menu), `…20.43.31.png` (landscape, 2 columns).
- Green action bar with up caret, title **"Apps"** or **"Games"**, search and overflow.
- Tabs, in order: `CATEGORIES`, `FEATURED`, `TOP PAID`, `TOP FREE`, `TOP GROSSING`, `TOP NEW PAID`, `TOP NEW FREE`, `TRENDING`. **The default selected tab is FEATURED.**
- **CATEGORIES tab:** two white buttons side by side, **EDITORS' CHOICE** and **STAFF PICKS** (14sp UPPERCASE `#666`, 44dp tall, 1dp shadow, 4dp gap). Under them, a plain list of category rows (§2). In the Apps store the first row is **GAMES** (it opens `/store/games`), followed by the app categories. The Games store lists the game categories (§7).
- **FEATURED** and **TRENDING:** 3-column grid.
- **TOP PAID, TOP FREE, TOP GROSSING, TOP NEW PAID, TOP NEW FREE:** ranked `ListCard` lists. In landscape or on wide screens (≥ 600dp), show **2 columns** (see `…20.43.31.png`).
- Lists use `FlatList` and should feel endless: repeat or shuffle the catalog up to about 50 rows.

### 4.3 Editors' Choice: `store/[kind]/editors-choice.tsx`
Ref: `02-browsing/…20.30.55.png`.
- Green action bar titled "Editors' Choice".
- An intro block on `pageBg`: a small UPPERCASE gray label `EDITORS' CHOICE` (13sp, `#777`), then a 17sp description clamped to 2 lines with a `⌄` chevron at the bottom right that expands it.
- Then a vertical list of `FeatureCard`s.

### 4.4 Staff Picks: `store/[kind]/staff-picks.tsx`
Ref: `02-browsing/…20.31.09.png`. Green action bar, an italic section heading "Staff Picks", then a 3-column grid.

### 4.5 Category: `category/[kind]/[slug].tsx`
Green action bar titled with the category name in Title Case. Tabs: `TOP PAID`, `TOP FREE`, `TOP GROSSING`, `TOP NEW PAID`, `TOP NEW FREE`, `TRENDING` (default TOP PAID). Reuse the store tab components, filtered by category.

### 4.6 App details: `src/app/app/[id].tsx` (the most important screen)
Ref: `05-app-pages/…22.07.23.png` (not installed), `…22.07.27.png` (permissions dialog), `…22.13.08.png` (downloading), `…22.13.59.png` (installed), `…21.16.29.png`, `…21.16.34.png`, `…21.16.47.png` and `…21.17.11.png` (scrolling content), `…22.22.21.png` (buy dialog), `…22.22.jpg` (payment options).

**Action bar:** green, titled "Apps" or "Games" depending on the app's kind. Actions: search and share. Paid apps that aren't owned also get a wishlist bookmark. Then overflow.

**Sticky header block** (white, stays pinned while the content scrolls under it, as in the references):
- 96dp icon at left with 8dp padding.
- To its right: name 24sp `textPrimary`, then developer **UPPERCASE** 14sp `textSecondary` with a blue verified tick.
- Button area at the bottom right, about 50% of the width. Its states:

| State | UI |
|---|---|
| Free, not installed | One `accent` button, white text **"Install"** |
| Paid, not purchased | One `accent` button showing the price, such as **"$0.99"** |
| Downloading | Gray text "Downloading…" plus a 4dp `holoBlue` progress bar (indeterminate first, then filling) and an `✕` cancel button at right |
| Installing | Same, with the text "Installing…" and an indeterminate bar |
| Installed | Two stacked `darkButton` buttons: **Open** and **Uninstall** |
| Update available | **Update** (`accent`) and **Uninstall** (`darkButton`) |

- Under the header, a **3dp `accent` horizontal rule** across the full width.

**Install flow:** Install, then the **App permissions** dialog (title "App permissions"; rows such as "Storage / Modify or delete the contents of your USB storage", "Network communication / Full network access"; a "See all ⌄" row that expands; footer **ACCEPT**). Accept, then *Downloading* (simulate about 3 seconds), then *Installing* (about 1 second), then *Installed*. Cancelling with ✕ returns to the Install state.

**Paid flow:** tap the price, and a **buy dialog** opens: app name 20sp at left, price in `accentText` with a `⌄` at right, "Play balance: $19.70" under it in `#999`, an empty area, and a footer with **BUY**. Tapping the price row opens **Payment options**: the account email, "Play balance: $19.70 ✓", an `OTHER OPTIONS` subheader, and the rows *Redeem code* and *Add payment method*. These rows only close the dialog; they have no forms. **BUY** marks the app purchased, then shows the permissions dialog, then the download flow as above.

**Uninstall:** a Holo confirm dialog, "Do you want to uninstall this app?" with Cancel / OK. OK returns the app to Install (or the price button becomes "Install" if it was purchased).

**Scrolling content**, in order, on `pageBg`:
1. **Screenshot strip:** a horizontal scroll of tall placeholder screenshots, about 200dp high and 4dp apart. If the app has a video, the first item is a 16:9 thumbnail with a circular ▶ play overlay. Generate placeholders in code from the app's color.
2. **Info row:** at left, stars plus the rating count ("1,579,129") and below that "100,000,000+ downloads"; at right, the date ("Mar 15, 2013") and below that the size ("33.83MB"). All 14sp `textMeta`.
3. **TOP DEVELOPER** row: a small blue diamond icon plus `TOP DEVELOPER` in `badgeBlue`, 15sp. Show it only when the app's `topDeveloper` is true.
4. **☐ Do not auto-update** checkbox row. Only when installed. The checkbox is Holo style in `holoBlue`.
5. **Rate & review** row: italic heading at left, 5 outline stars at right. Tapping a star opens a review dialog with stars, a title field, a review field and OK, and the result is saved locally.
6. **What's new:** italic heading, then body text 16sp `textSecondary`, collapsed to about 5 lines with a `⌄` chevron at the bottom right that expands it.
7. **Description:** same pattern as What's new.
8. **Reviews:** italic heading.
   - At left, an **Average box**: a `#777` header strip with white "Average", then a big "4.3" (40sp), stars, and the count.
   - At right, a **histogram** of 5 rows from "5 stars" to "1 star": the label, a bar (`#D3D3D3` fill on transparent, width proportional to the count) and the count.
   - Then 3 review items: a 40dp avatar (a colored circle with initials), a bold title, small stars, the reviewer name and date, the review text, and a gray thumbs icon at the top right.
   - Then an `ALL REVIEWS` chip at the bottom right, opening `/app/[id]/reviews`.
9. **More by {developer}:** italic heading plus a `MORE` chip, then one row of 3 GridCards. Installed apps show `INSTALLED` instead of a price.
10. **Users Also Installed:** same layout.
11. **Developer** block: rows for *Visit website*, *Send email* and *Privacy policy* (no-ops or a toast), plus a **Permissions** summary row.

### 4.7 My Apps: `src/app/my-apps.tsx`
Ref: `04-my-apps/…21.20.28.png` (Installed), `…21.20.21.png` (All), and optionally `…21.19.56.png` (tablet two-pane layout).
- Green action bar titled "My Apps". Tabs: `INSTALLED`, `ALL`.
- **INSTALLED:**
  - Italic heading "Updates" at left, with an `UPDATE n` chip at right (`accent`). Tapping the chip runs the download flow for each update in turn.
  - Then ListCards (without rank numbers) with the status `UPDATE`.
  - Then an italic heading "Up to date" with the count at right (22sp light, `#555`), then ListCards with the status `INSTALLED`.
- **ALL:**
  - A right-aligned account line at the top, `you@example.com` (18sp `textPrimary`).
  - Then every app the user has ever installed or bought. Currently installed apps show `INSTALLED`. Others show `FREE` or `PURCHASED` and an `✕` at the top right that removes them from the list.
- Tapping a card opens the app page.

### 4.8 Search: `src/app/search.tsx`
Ref: `01-home/…20.32.51.png`.
- The action bar becomes a search field: up caret plus bag icon, then a text input (20sp white, underline in white at 40%), an `✕` clear button and overflow.
- While typing, show a suggestion list (white rows, 48dp, magnifier icon) filtered from app names. There is also a recent-queries history, which can be cleared in Settings.
- On submit, show results: an italic heading **"Apps"** with an `N RESULTS` chip at right (`accent`, white 12sp UPPERCASE), and a heading **"Games"** with its own chip if any games match. Results are ListCards without rank, at most 5 per section. Tapping a heading shows all results for that section.

### 4.9 Settings: `src/app/settings.tsx`
Ref: `06-settings/…21.58.07.png` and `…21.58.10.png`.
- **Holo Dark** theme: `settingsBg` background, neutral gray action bar titled "Settings".
- Section headers are 14sp bold UPPERCASE `settingsSection`, with a 1px `settingsDivider` under each.
- Rows are 64–72dp tall: title 18sp `#E6E6E6`, summary 14sp `#999`, and a Holo checkbox at right (`settingsCheck`) where applicable.
- **GENERAL:**
  - *Notifications*: "Notify me about updates to apps or games that I downloaded" ☑
  - *Auto-update apps*: "Auto-update apps over Wi-Fi only". Opens a single-choice dialog with the options *Do not auto-update apps*, *Auto-update apps at any time*, *Auto-update apps over Wi-Fi only*, and the summary changes to match.
  - *Auto-add widgets*: "Automatically add Home screen widgets for new apps" ☐
  - *Clear search history*: "Remove all the searches you have performed". Tapping it clears the search history and shows a toast.
- **USER CONTROLS:**
  - *Content filtering*: "Set the content filtering level to restrict apps that can be downloaded". Opens a multi-choice dialog: *Everyone*, *Low maturity*, *Medium maturity*, *High maturity*.
  - *Password*: "Use password to restrict purchases" ☑ (toggle only, no password entry).
- **ABOUT:**
  - *Open source licenses*
  - *Build version*: "Version: 4.0.25"
- Every setting persists in AsyncStorage.

### 4.10 Help
The Home overflow item *Help* can show a simple Holo dialog: "Play Store 4 recreation — a UI study." with OK.

---

## 5. State (`src/state/store.tsx`)

Use React context with a reducer, persisted to AsyncStorage:

```ts
type InstallState = 'none' | 'downloading' | 'installing' | 'installed';
interface AppState {
  installs: Record<string, { state: InstallState; progress: number; hasUpdate?: boolean; autoUpdate: boolean }>;
  purchased: string[];          // app ids
  library: string[];            // ever installed or purchased (My Apps > ALL)
  wishlist: string[];
  myReviews: Record<string, { stars: number; title: string; body: string }>;
  searchHistory: string[];
  welcomeDismissed: boolean;
  settings: { notifications: boolean; autoUpdate: 'never' | 'any' | 'wifi'; autoAddWidgets: boolean;
              contentFilter: string[]; password: boolean };
}
```

- Seed state on first launch: 6 apps installed, 2 of them with `hasUpdate: true`, and 3 more in the library but not installed. Then My Apps looks like the reference straight away.
- The download simulation is a timer in the provider, so it keeps running when you leave the app page. Cards update live: during a download, a list card's status shows a thin progress bar instead of a label.

---

## 6. Interaction and motion

- Screen transitions: Android-style default (fade and slight upward slide). Use Stack defaults on Android and `animation: 'fade_from_bottom'` on iOS and web.
- Touch feedback: Holo used a **flat blue highlight** (`#33B5E5` at about 40%) on press, not ripples. Use `Pressable` with `style={({pressed}) => pressed && {backgroundColor: 'rgba(51,181,229,0.4)'}}` on cards, rows and tiles.
- Popup menus and dialogs fade in over 150ms.
- Show a toast (black rounded pill at the bottom, white 14sp) for no-op actions: Share, Visit website, Open, and similar.

---

## 7. Fake catalog (`src/data/catalog.ts`)

All names are **fictional**. Icons: rounded-square background in `color`, white `MaterialCommunityIcons` glyph `glyph`. Placeholder screenshots are generated from `color`.

```ts
interface App {
  id: string; kind: 'apps' | 'games'; name: string; developer: string; category: string;
  price: number;            // 0 = free
  rating: number; ratingCount: number; downloads: string; size: string; updated: string;
  glyph: string; color: string; topDeveloper?: boolean; editorsChoice?: boolean;
  hasVideo?: boolean; description: string; whatsNew: string;
  histogram: [number, number, number, number, number];   // 5 to 1 stars
}
```

Start with at least these 24 and add more as needed:

| id | kind | name | developer | category | price | glyph | color |
|---|---|---|---|---|---|---|---|
| inkwell | apps | Inkwell Notes | Papercraft Labs | Productivity | 0 | `notebook` | `#F4C20D` |
| skymail | apps | SkyMail | Cirrus Inc. | Communication | 0 | `email` | `#D9473A` |
| keyflow | apps | KeyFlow Keyboard | Flowtype Ltd | Tools | 3.99 | `keyboard` | `#2B2F3A` |
| snapvault | apps | SnapVault Backup | Vaultworks | Tools | 6.58 | `safe` | `#C27C0E` |
| widgetry | apps | Widgetry | Lantern Studio | Personalization | 2.49 | `widgets` | `#2A9FD6` |
| lumen | apps | Lumen Launcher Pro | Lumen Software | Personalization | 4.99 | `rocket-launch` | `#E8452C` |
| podnest | apps | PodNest Podcasts | Nestcast | News & Magazines | 0 | `podcast` | `#F28A1E` |
| ringcraft | apps | RingCraft | Tonelab | Music & Audio | 0 | `music-note` | `#1E88E5` |
| tablebook | apps | TableBook | Dineflow | Lifestyle | 0 | `silverware-fork-knife` | `#C62828` |
| pinpoint | apps | PinPoint Maps | Waymark Co. | Travel & Local | 0 | `map-marker` | `#26A69A` |
| batteryring | apps | Battery Ring (BETA) | Tomas Ward | Tools | 0 | `battery-70` | `#455A64` |
| filecaddy | apps | File Caddy | Caddy Apps | Productivity | 0 | `folder` | `#3949AB` |
| chirp | apps | Chirp Messenger | Birdhouse | Social | 0 | `message-text` | `#43A047` |
| ledger | apps | Pocket Ledger | Coinleaf | Finance | 1.99 | `cash` | `#2E7D32` |
| stormy | apps | Stormy Weather | Isobar Labs | Weather | 0.99 | `weather-lightning-rainy` | `#5C6BC0` |
| rockrunner | games | Rock Runner | Pebble Games | Arcade & Action | 0.99 | `run-fast` | `#8D6E63` |
| blockvale | games | Blockvale | Cubeforge | Arcade & Action | 6.99 | `cube-outline` | `#558B2F` |
| tilejam | games | Tile Jam | Puzzlebox | Brain & Puzzle | 0 | `view-grid` | `#AB47BC` |
| fourpics | games | Four Frames, One Word | Wordnest | Brain & Puzzle | 0 | `image-multiple` | `#FFB300` |
| lasertrace | games | Laser Trace | Prism Play | Brain & Puzzle | 0 | `laser-pointer` | `#E53935` |
| hoopcity | games | Hoop City | Courtside | Sports Games | 0 | `basketball` | `#EF6C00` |
| redline | games | Redline Racing | Apex Motion | Racing | 0 | `car-sports` | `#1565C0` |
| acesolitaire | games | Ace Solitaire | Feltworks | Cards & Casino | 0 | `cards-playing` | `#2E7D32` |
| petparlor | games | Pet Parlor | Tailwag Studio | Casual | 0 | `paw` | `#F06292` |

Write 2–3 sentences of original description text for each app. Ratings should be 3.5–4.8, rating counts from 1,200 to 1,800,000, and downloads in buckets like "1,000,000+".

**App categories (2013):** Books & Reference, Business, Comics, Communication, Education, Entertainment, Finance, Health & Fitness, Libraries & Demo, Lifestyle, Live Wallpaper, Media & Video, Medical, Music & Audio, News & Magazines, Personalization, Photography, Productivity, Shopping, Social, Sports, Tools, Transportation, Travel & Local, Weather, Widgets.

**Game categories (2013):** Arcade & Action, Brain & Puzzle, Cards & Casino, Casual, Live Wallpaper, Racing, Sports Games, Widgets.

**Reviews:** write about 30 fictional reviews (name, date in early 2013, stars, title, body) and spread them across the apps.

---

## 8. Build order

1. Setup (§1), theme tokens, fonts, root Stack.
2. `ActionBar`, `TabStrip`, the pager, and the cards (`ListCard`, `GridCard`, `Stars`, `AppIcon`).
3. Catalog data and the state provider.
4. Store screen with all tabs, then the Category, Editors' Choice and Staff Picks screens.
5. App details page and the full install, buy and uninstall flows.
6. My Apps.
7. Home.
8. Search.
9. Settings (dark theme).
10. Polish: press states, toasts, the 2-column landscape list, persistence.

## 9. Done checklist

- [ ] `npx tsc --noEmit` and `npx expo lint` both pass.
- [ ] It runs in Expo Go (or a dev build) on Android or iOS, and on web.
- [ ] At a 384×640 viewport, every screen in §4 lines up with its reference screenshot: action bar height, tab strip, card sizes, colors and type sizes.
- [ ] Install flow works end to end (permissions, downloading, installing, Open/Uninstall), and the state shows on the store lists and in My Apps.
- [ ] Paid flow works (buy dialog, payment options, BUY, permissions, download).
- [ ] Settings toggles and dialogs persist after an app restart.
- [ ] No Google Play logo, no real app names, icons or characters, and nothing from `reference/` bundled into the app.
- [ ] No Music, Movies, Books or Magazines screens or tiles.
