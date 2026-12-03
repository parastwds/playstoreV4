// Fictional catalog. Every name, developer and description here is made up.
export type Kind = 'apps' | 'games';

export interface App {
  id: string;
  kind: Kind;
  name: string;
  developer: string;
  verified: boolean;
  category: string;
  price: number; // 0 = free
  rating: number;
  ratingCount: number;
  downloads: string;
  size: string;
  updated: string;
  glyph: string;
  color: string;
  topDeveloper: boolean;
  editorsChoice: boolean;
  hasVideo: boolean;
  tagline: string;
  description: string;
  whatsNew: string;
  histogram: [number, number, number, number, number]; // 5 stars .. 1 star
  permissions: { title: string; detail: string }[];
}

export interface Review {
  author: string;
  date: string;
  stars: number;
  title: string;
  body: string;
  color: string;
}

type Row = [
  id: string,
  kind: Kind,
  name: string,
  developer: string,
  category: string,
  price: number,
  glyph: string,
  color: string,
  tagline: string,
  description: string,
];

const ROWS: Row[] = [
  ['inkwell', 'apps', 'Inkwell Notes', 'Papercraft Labs', 'Productivity', 0, 'notebook', '#F4C20D', 'Catch every thought', 'Inkwell keeps quick notes, checklists and voice memos in one tidy place. Color-code what matters, pin the urgent stuff and find anything again with instant search. Your notes sync quietly in the background so they are on every device you own.'],
  ['skymail', 'apps', 'SkyMail', 'Cirrus Inc.', 'Communication', 0, 'email', '#D9473A', 'Email that stays out of your way', 'SkyMail is built on the idea that email can be more intuitive, efficient, and useful. Threads keep conversations together, labels keep the inbox calm, and offline search finds that one message from last spring. Reply, archive or delete straight from notifications.'],
  ['keyflow', 'apps', 'KeyFlow Keyboard', 'Flowtype Ltd', 'Tools', 3.99, 'keyboard', '#2B2F3A', 'Type less, say more', 'KeyFlow learns the way you write and predicts your next word before you reach for it. Glide a finger across the keys or tap as usual; either way the corrections are quick and rarely wrong. Fifteen themes and three layouts are included.'],
  ['snapvault', 'apps', 'SnapVault Backup', 'Vaultworks', 'Tools', 6.58, 'safe', '#C27C0E', 'Back up everything, restore anything', 'SnapVault saves your apps, settings and messages on a schedule you choose. Restore a single app or the whole phone in a few taps. Backups can be kept on your memory card or pushed to the cloud storage you already use.'],
  ['widgetry', 'apps', 'Widgetry', 'Lantern Studio', 'Personalization', 2.49, 'widgets', '#2A9FD6', 'Beautiful widgets for your home screen', 'Widgetry dresses your home screen with clean clocks, forecasts and toggles. Pick from dozens of skins, resize freely and mix them to taste. Battery friendly by design, with no background service to babysit.'],
  ['lumen', 'apps', 'Lumen Launcher Pro', 'Lumen Software', 'Personalization', 4.99, 'rocket-launch', '#E8452C', 'The home screen, your way', 'Lumen replaces your home screen with one you actually control. Scrollable docks, custom gestures, icon themes and folder styles are all a long-press away. It is fast on old phones and faster on new ones.'],
  ['podnest', 'apps', 'PodNest Podcasts', 'Nestcast', 'News & Magazines', 0, 'podcast', '#F28A1E', 'Your shows, always ready', 'PodNest downloads new episodes while you sleep so they are ready for the commute. Variable speed, silence trimming and a sleep timer come standard. Build playlists that refill themselves as new episodes arrive.'],
  ['ringcraft', 'apps', 'RingCraft', 'Tonelab', 'Music & Audio', 0, 'music-note', '#1E88E5', 'Cut ringtones in seconds', 'RingCraft turns any song on your phone into a ringtone, alarm or notification sound. Drag the handles on the waveform, preview, and save. Fade in and fade out are one tap each.'],
  ['tablebook', 'apps', 'TableBook', 'Dineflow', 'Lifestyle', 0, 'silverware-fork-knife', '#C62828', 'Dinner, sorted', 'TableBook shows open tables at restaurants around you and books one in three taps. Browse menus, read diner notes and collect points with every reservation. Reminders make sure you actually turn up.'],
  ['pinpoint', 'apps', 'PinPoint Maps', 'Waymark Co.', 'Travel & Local', 0, 'map-marker', '#26A69A', 'Find your way anywhere', 'PinPoint gives you clear maps, turn-by-turn directions and live transit times. Save areas for offline use before you travel. Drop pins, share your arrival time and never circle the block again.'],
  ['batteryring', 'apps', 'Battery Ring (BETA)', 'Tomas Ward', 'Tools', 0, 'battery-70', '#455A64', 'Battery level at a glance', 'Battery Ring puts a crisp circular battery meter on your home screen and in the status bar. Tap it for charge history and time-remaining estimates. This is a beta, and feedback is welcome.'],
  ['filecaddy', 'apps', 'File Caddy', 'Caddy Apps', 'Productivity', 0, 'folder', '#3949AB', 'A file manager with manners', 'File Caddy browses, copies, zips and shares the files on your device and memory card. Two panes make moving things painless. Connect to network shares and cloud drives from the same screen.'],
  ['chirp', 'apps', 'Chirp Messenger', 'Birdhouse', 'Social', 0, 'message-text', '#43A047', 'Chat without the clutter', 'Chirp is fast, simple messaging for the people you actually talk to. Send photos, voice notes and your location over Wi-Fi or mobile data. Group chats hold up to fifty friends.'],
  ['ledger', 'apps', 'Pocket Ledger', 'Coinleaf', 'Finance', 1.99, 'cash', '#2E7D32', 'Know where the money went', 'Pocket Ledger tracks spending by category with a few taps per purchase. Monthly budgets, tidy charts and export to spreadsheet are built in. No account needed; your numbers stay on your phone.'],
  ['stormy', 'apps', 'Stormy Weather', 'Isobar Labs', 'Weather', 0.99, 'weather-lightning-rainy', '#5C6BC0', 'Forecasts worth trusting', 'Stormy shows hourly and ten-day forecasts with animated radar. Severe weather alerts arrive before the clouds do. Add as many cities as you like and swipe between them.'],
  ['shutterbox', 'apps', 'Shutterbox Camera', 'Aperture Lane', 'Photography', 1.49, 'camera', '#6D4C41', 'A better camera in your pocket', 'Shutterbox adds manual focus, exposure lock, a level and a burst mode to your phone camera. Twenty film-style filters are applied live in the viewfinder. Shots save at full resolution every time.'],
  ['daybook', 'apps', 'Daybook Calendar', 'Papercraft Labs', 'Productivity', 0, 'calendar', '#0097A7', 'Plan the week at a glance', 'Daybook lays out your week in a clean agenda with color for every calendar. Create events in plain words and it fills in the details. Widgets in four sizes are included.'],
  ['tallyup', 'apps', 'TallyUp Calculator', 'Caddy Apps', 'Tools', 0, 'calculator', '#546E7A', 'Sums, simply', 'TallyUp is a calculator with a running tape so you can check your work. Scientific functions slide in from the side. Copy any result with a long press.'],
  ['lingo', 'apps', 'Lingo Translate', 'Cirrus Inc.', 'Education', 0, 'translate', '#1976D2', 'Understand sixty languages', 'Lingo translates typed, spoken and handwritten text between sixty languages. Download language packs to use it without a connection. Star phrases to build your own phrasebook.'],
  ['torchlite', 'apps', 'Torchlite', 'Tomas Ward', 'Tools', 0, 'flashlight', '#F9A825', 'The brightest little flashlight', 'Torchlite switches on your camera flash instantly with one big button. A home screen widget and a strobe mode are included. It asks for nothing it does not need.'],
  ['newsleaf', 'apps', 'Newsleaf', 'Nestcast', 'News & Magazines', 0, 'newspaper', '#37474F', 'Your social news magazine', 'Newsleaf gathers stories from the sources you follow into pages you can flip through. Save articles for the train and read them offline. The more you read, the better it gets at picking the front page.'],
  ['pulsefit', 'apps', 'PulseFit Tracker', 'Coinleaf', 'Health & Fitness', 0, 'heart-pulse', '#E53935', 'Every run, counted', 'PulseFit records your runs, rides and walks with pace, distance and a map of the route. Set a weekly goal and watch the streak build. Audio cues keep you on pace without looking at the screen.'],
  ['cartwheel', 'apps', 'Cartwheel Shopping', 'Dineflow', 'Shopping', 0, 'cart', '#8E24AA', 'Lists that shop with you', 'Cartwheel keeps shared shopping lists that update for everyone at once. Items sort themselves by aisle after a few trips. Scan a barcode to add the exact thing you ran out of.'],
  ['nightowl', 'apps', 'Night Owl Alarm', 'Lantern Studio', 'Lifestyle', 0.99, 'alarm', '#283593', 'Wake up gently', 'Night Owl raises the volume slowly and can make you solve a puzzle before it stops. Track sleep by leaving the phone on the mattress. Bedtime reminders nudge you toward eight hours.'],

  ['rockrunner', 'games', 'Rock Runner', 'Pebble Games', 'Arcade & Action', 0.99, 'run-fast', '#8D6E63', 'Run. Jump. Do not look back.', 'Rock Runner is an endless sprint through canyons, rope bridges and crumbling temples. Swipe to turn, jump and slide, and tilt to grab the coins. Unlock new runners and power-ups the further you get.'],
  ['blockvale', 'games', 'Blockvale', 'Cubeforge', 'Arcade & Action', 6.99, 'cube-outline', '#558B2F', 'Dig, build, survive', 'Blockvale drops you into a world made of blocks and lets you reshape all of it. Mine by day, build a shelter before dark, and craft what you need to see the morning. Creative mode gives you every block and no monsters.'],
  ['tilejam', 'games', 'Tile Jam', 'Puzzlebox', 'Brain & Puzzle', 0, 'view-grid', '#AB47BC', 'Match three, then three more', 'Tile Jam is a bright matching puzzle with four hundred levels and counting. Line up three tiles to clear them and chain combos to fill the meter. New level packs arrive every month.'],
  ['fourframes', 'games', 'Four Frames, One Word', 'Wordnest', 'Brain & Puzzle', 0, 'image-multiple', '#FFB300', 'Four pictures. What is the word?', 'Each puzzle shows four pictures that share one word. Guess it from the jumbled letters to move on. It starts easy and does not stay that way.'],
  ['lasertrace', 'games', 'Laser Trace', 'Prism Play', 'Brain & Puzzle', 0, 'laser-pointer', '#E53935', 'Bend the beam', 'Laser Trace asks you to bounce a beam off mirrors to light every target on the board. Two hundred hand-made puzzles go from gentle to devious. There are no timers and no lives; just think.'],
  ['hoopcity', 'games', 'Hoop City', 'Courtside', 'Sports Games', 0, 'basketball', '#EF6C00', 'College ball in your pocket', 'Hoop City puts you on the court with quick, flick-to-shoot basketball. Build a team, climb the bracket and take the trophy home. Daily shootouts keep your aim sharp.'],
  ['redline', 'games', 'Redline Racing', 'Apex Motion', 'Racing', 0, 'car-sports', '#1565C0', 'Real tracks. Real close finishes.', 'Redline Racing fills a 22-car grid on circuits from around the world. Tilt to steer or use the on-screen wheel, and tune your car between events. Race ghosts of your friends even when they are offline.'],
  ['acesolitaire', 'games', 'Ace Solitaire', 'Feltworks', 'Cards & Casino', 0, 'cards-playing', '#2E7D32', 'The classic, done properly', 'Ace Solitaire deals crisp, readable cards with smooth drag and drop. Draw one or draw three, with unlimited undo. Statistics track your streaks and best times.'],
  ['petparlor', 'games', 'Pet Parlor', 'Tailwag Studio', 'Casual', 0, 'paw', '#F06292', 'Run the cutest shop in town', 'Pet Parlor lets you raise puppies, kittens and bunnies and find them good homes. Decorate the shop, unlock new breeds and visit your friends. Seasonal events bring limited-edition pets.'],
  ['chipstack', 'games', 'Chip Stack Poker', 'Feltworks', 'Cards & Casino', 0, 'poker-chip', '#263238', 'Pull up a chair', 'Chip Stack seats you at friendly tables for a quick hand or a long tournament. Free chips arrive every four hours. Play with friends or take your chances with strangers.'],
  ['starforge', 'games', 'Starforge Defense', 'Cubeforge', 'Arcade & Action', 2.99, 'space-invaders', '#4527A0', 'Hold the line', 'Starforge is tower defense among the asteroids. Place turrets, upgrade them between waves and survive thirty increasingly rude invasions. Endless mode is there when you finish the campaign.'],
  ['knightfall', 'games', 'Knightfall Chess', 'Puzzlebox', 'Brain & Puzzle', 0, 'chess-knight', '#5D4037', 'Chess for every level', 'Knightfall plays a patient game for beginners and a ruthless one for experts. Hints explain why a move is good, not just what it is. Solve a fresh puzzle every day.'],
  ['dunehopper', 'games', 'Dune Hopper', 'Apex Motion', 'Racing', 1.99, 'motorbike', '#D84315', 'Big air, bigger dunes', 'Dune Hopper is a physics racer across rolling desert tracks. Lean back for wheelies, forward for landings and try not to end up upside down. Forty tracks and six bikes to unlock.'],
  ['castleclash', 'games', 'Castle Quarrel', 'Pebble Games', 'Casual', 0, 'castle', '#6A1B9A', 'Build it. Defend it.', 'Castle Quarrel has you raise walls, train a small army and borrow your neighbor\'s gold. Join a guild and plan raids together. A new kingdom opens every season.'],
  ['bowlmaster', 'games', 'Bowl Master', 'Courtside', 'Sports Games', 0, 'bowling', '#00838F', 'Strike after strike', 'Bowl Master is ten-pin bowling with a flick of the finger. Add spin by curving your swipe. Play the career ladder or pass the phone around the room.'],
  ['deepdive', 'games', 'Deep Dive', 'Prism Play', 'Arcade & Action', 0, 'submarine', '#0277BD', 'How far down can you go?', 'Deep Dive sends a tiny submarine into a very large ocean. Dodge the wildlife, collect pearls and upgrade the hull. The deeper you go, the stranger it gets.'],
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const pick = (seed: number, n: number) => seed % n;

const DOWNLOAD_BUCKETS = ['50,000+', '100,000+', '500,000+', '1,000,000+', '5,000,000+', '10,000,000+', '50,000,000+', '100,000,000+'];
const MONTHS = ['Jan', 'Feb', 'Mar'];
const VERIFIED = new Set(['Cirrus Inc.', 'Flowtype Ltd', 'Lantern Studio', 'Nestcast', 'Dineflow', 'Cubeforge', 'Pebble Games', 'Apex Motion', 'Papercraft Labs', 'Coinleaf']);
const TOP_DEVS = new Set(['Cirrus Inc.', 'Pebble Games', 'Cubeforge', 'Apex Motion', 'Papercraft Labs']);
const EDITORS = new Set(['keyflow', 'newsleaf', 'redline', 'blockvale', 'inkwell', 'dunehopper', 'pinpoint', 'lasertrace', 'pulsefit']);
const VIDEO = new Set(['rockrunner', 'blockvale', 'redline', 'tilejam', 'lumen', 'newsleaf', 'dunehopper', 'starforge']);

const PERMS = [
  { title: 'Storage', detail: 'Modify or delete the contents of your USB storage' },
  { title: 'Phone calls', detail: 'Read phone status and identity' },
  { title: 'Network communication', detail: 'Full network access' },
  { title: 'Your location', detail: 'Approximate location (network-based)' },
  { title: 'System tools', detail: 'Prevent phone from sleeping' },
  { title: 'Hardware controls', detail: 'Control vibration' },
  { title: 'Your accounts', detail: 'Find accounts on the device' },
];

const NEWS = [
  'Android 4.1 (Jelly Bean) and up:\n• Reply, archive or delete from notifications - no need to open the app\n\nAndroid 4.0 (Ice Cream Sandwich) and up:\n• Faster search, even when you\'re offline\n• Bug fixes and performance improvements',
  '• New look with bigger artwork\n• Faster start-up on older devices\n• Fixed a crash when rotating the screen\n• Lots of small polish',
  '• Twenty new levels\n• Smoother frame rate\n• Fixed the bug where progress was not saved after a call\n• Thanks for all the feedback!',
  '• Added tablet layout\n• Reduced battery use in the background\n• Translations for six more languages',
];

export const APPS: App[] = ROWS.map(([id, kind, name, developer, category, price, glyph, color, tagline, description]) => {
  const h = hash(id);
  const rating = 3.5 + (h % 14) / 10; // 3.5 .. 4.8
  const ratingCount = 1200 + (h % 1790000);
  const weights = rating > 4.3 ? [0.66, 0.18, 0.07, 0.03, 0.06] : rating > 3.9 ? [0.52, 0.22, 0.11, 0.06, 0.09] : [0.4, 0.22, 0.15, 0.09, 0.14];
  const histogram = weights.map((w) => Math.round(w * ratingCount)) as App['histogram'];
  const permCount = 3 + pick(h >>> 3, 4);
  return {
    id,
    kind,
    name,
    developer,
    verified: VERIFIED.has(developer),
    category,
    price,
    rating: Math.round(rating * 10) / 10,
    ratingCount,
    downloads: DOWNLOAD_BUCKETS[Math.min(7, Math.floor(Math.log10(ratingCount)) + pick(h >>> 5, 2))],
    size: `${(1 + (h % 4200) / 100).toFixed(2)}MB`,
    updated: `${MONTHS[pick(h >>> 7, 3)]} ${1 + pick(h >>> 9, 19)}, 2013`,
    glyph,
    color,
    topDeveloper: TOP_DEVS.has(developer),
    editorsChoice: EDITORS.has(id),
    hasVideo: VIDEO.has(id),
    tagline,
    description,
    whatsNew: NEWS[kind === 'games' ? 2 : pick(h >>> 11, NEWS.length)],
    histogram,
    permissions: PERMS.slice(0, permCount),
  };
});

const BY_ID = new Map(APPS.map((a) => [a.id, a]));
export const getApp = (id: string) => BY_ID.get(id);
export const asKind = (v: unknown): Kind => (v === 'games' ? 'games' : 'apps');
export const byKind = (kind: Kind) => APPS.filter((a) => a.kind === kind);

export const APP_CATEGORIES = [
  'Books & Reference', 'Business', 'Comics', 'Communication', 'Education', 'Entertainment', 'Finance',
  'Health & Fitness', 'Libraries & Demo', 'Lifestyle', 'Live Wallpaper', 'Media & Video', 'Medical',
  'Music & Audio', 'News & Magazines', 'Personalization', 'Photography', 'Productivity', 'Shopping',
  'Social', 'Sports', 'Tools', 'Transportation', 'Travel & Local', 'Weather', 'Widgets',
];
export const GAME_CATEGORIES = [
  'Arcade & Action', 'Brain & Puzzle', 'Cards & Casino', 'Casual', 'Live Wallpaper', 'Racing', 'Sports Games', 'Widgets',
];
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const categoryFromSlug = (kind: Kind, slug: string) =>
  (kind === 'games' ? GAME_CATEGORIES : APP_CATEGORIES).find((c) => slugify(c) === slug) ?? slug;

export type ListKey = 'featured' | 'top-paid' | 'top-free' | 'top-grossing' | 'top-new-paid' | 'top-new-free' | 'trending';

function shuffled<T>(arr: T[], seed: string) {
  return arr
    .map((v, i) => ({ v, k: hash(seed + i) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.v);
}

/** Ranked list for a store tab. Padded by cycling so lists feel long, like the real store. */
export function listFor(kind: Kind, key: ListKey, category?: string, length = 48): App[] {
  let pool = byKind(kind);
  if (category) {
    const inCat = pool.filter((a) => a.category === category);
    // Small catalogs: fall back to a category-seeded slice so no category page is empty.
    pool = inCat.length >= 3 ? inCat : [...inCat, ...shuffled(pool.filter((a) => a.category !== category), category).slice(0, 9 - inCat.length)];
  }
  let base: App[];
  switch (key) {
    case 'top-paid':
      base = pool.filter((a) => a.price > 0).sort((a, b) => b.ratingCount - a.ratingCount);
      break;
    case 'top-free':
      base = pool.filter((a) => a.price === 0).sort((a, b) => b.ratingCount - a.ratingCount);
      break;
    case 'top-grossing':
      base = shuffled(pool, 'gross' + kind).sort((a, b) => b.price * b.ratingCount - a.price * a.ratingCount);
      break;
    case 'top-new-paid':
      base = shuffled(pool.filter((a) => a.price > 0), 'newpaid' + kind);
      break;
    case 'top-new-free':
      base = shuffled(pool.filter((a) => a.price === 0), 'newfree' + kind);
      break;
    case 'trending':
      base = shuffled(pool, 'trend' + kind + (category ?? ''));
      break;
    default:
      base = shuffled(pool, 'feat' + kind);
  }
  if (base.length === 0) base = pool;
  const out: App[] = [];
  for (let i = 0; i < length; i++) out.push(base[i % base.length]);
  return out;
}

export const editorsChoice = (kind: Kind) => byKind(kind).filter((a) => a.editorsChoice);
export const staffPicks = (kind: Kind) => shuffled(byKind(kind), 'staff' + kind);
export const moreBy = (app: App) => APPS.filter((a) => a.developer === app.developer && a.id !== app.id);
export const alsoInstalled = (app: App) => shuffled(byKind(app.kind).filter((a) => a.id !== app.id), 'also' + app.id).slice(0, 6);

export function searchApps(q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const words = s.split(/\s+/);
  return APPS.filter((a) => {
    const hay = `${a.name} ${a.developer} ${a.category}`.toLowerCase();
    return words.some((w) => hay.includes(w));
  });
}

const REVIEWERS = ['Jason Duvall', 'Priya Nair', 'Marcus Webb', 'Elena Sokolova', 'Tom Ashby', 'Wen Li', 'Sara Goetz', 'Diego Ramos', 'Hannah Brooks', 'Kofi Mensah', 'Nora Lindqvist', 'Amir Haddad'];
const REVIEW_TEXT: [stars: number, title: string, body: string][] = [
  [5, 'Love it!!', 'I have loved it for years but this new update made me want to rate this. Being able to do everything from the notification is exactly what I wanted.'],
  [5, 'Does what it says', 'Simple, fast and no nonsense. Installed it on my old phone too and it runs just as well there.'],
  [4, 'Great, one request', 'Really polished. I would give five stars if there was a tablet layout in landscape. Otherwise perfect.'],
  [5, 'Best in its class', 'Tried four others before this one. This is the only one still on my phone.'],
  [3, 'Good but heavy', 'Works well, though it takes a while to open on my device. Hoping the next update trims it down.'],
  [4, 'Solid update', 'The new design is much cleaner. Took a day to get used to and now I prefer it.'],
  [2, 'Was better before', 'The last version suited me more. Please bring back the old settings screen.'],
  [5, 'Worth every cent', 'Paid for it without thinking twice after the first hour. The developer answers email quickly too.'],
  [4, 'Kids love it', 'Bought it for myself and now I never get my phone back. Could use a few more levels.'],
  [1, 'Keeps closing', 'Force closes on start since the update. Reinstalling did not help. Will change the rating when it is fixed.'],
  [5, 'Exactly right', 'Clean, quick and it stays out of the way. More apps should be like this.'],
  [4, 'Nearly perfect', 'Does almost everything I need. A dark theme would finish it off nicely.'],
];
const AVATARS = ['#7E57C2', '#26A69A', '#EF5350', '#5C6BC0', '#FFA726', '#66BB6A', '#8D6E63', '#29B6F6'];

export function reviewsFor(appId: string, count = 12): Review[] {
  const out: Review[] = [];
  for (let i = 0; i < count; i++) {
    const h = hash(appId + ':' + i);
    const [stars, title, body] = REVIEW_TEXT[(h >>> 2) % REVIEW_TEXT.length];
    out.push({
      author: REVIEWERS[h % REVIEWERS.length],
      date: `03/${String(1 + ((h >>> 4) % 19)).padStart(2, '0')}/2013`,
      stars,
      title,
      body,
      color: AVATARS[(h >>> 6) % AVATARS.length],
    });
  }
  return out;
}

export const EDITORS_BLURB =
  'Take a tour of some of the best Android apps on the Play Store. From addictive games to handy tools and every kind of app in between, these are the ones our editors keep coming back to.';
