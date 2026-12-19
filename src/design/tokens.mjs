/**
 * The design system: every value the site's look is made of, in one place.
 *
 * Editorial Harbour refresh: crisp warm-white paper (#fcfbf7), deep ink navy (#172433),
 * warm cream hero cards (#f9f3e4), cobalt harbour blue (#205dc4), photo-chemical amber,
 * and taxonomy sage, set in Newsreader Variable over DM Sans Variable with an IBM Plex Mono
 * index rail. Dark mode switches to midnight harbour (#111a26), slate hero panels (#1c2a3c),
 * warm cream ink (#f7f3ea), and bright sky-cobalt (#88b9ff).
 *
 * Three tiers:
 * 1. Primitives: four ramps (paper, cobalt, amber, sage) in OKLCH.
 * 2. Semantics: what a colour is for (ground, surface, hero, ink, accent, line...), once per theme.
 * 3. Scales: type roles, space, radius, elevation and motion, named for their job.
 *
 * Generated, measured, enforced: scripts/build-tokens.mjs writes src/styles/tokens.css from this
 * file (never edit tokens.css by hand); tests/design-tokens.test.ts fails if it is stale, if any
 * primitive falls outside sRGB, if a ramp is not monotonic in lightness, or if any pairing in
 * PAIRS misses WCAG AA in either theme; tests/design-hygiene.test.ts fails on raw colours and
 * easing curves anywhere else. The /system/ page renders all of it with live contrast ratios.
 */

/* ------------------------------------------------------------------ *
 * 1. Primitives — [L 0-1, C, h deg]
 * ------------------------------------------------------------------ */

/**
 * Paper: crisp warm paper at the light end transitioning cleanly into deep harbour slate and
 * midnight navy at the dark end.
 */
export const paper = {
  0: [1, 0, 0],
  25: [0.996, 0.002, 95],
  50: [0.9877, 0.0054, 95.1],
  75: [0.9649, 0.0208, 88.72],
  100: [0.9647, 0.0127, 86.83],
  150: [0.8985, 0.0034, 145.55],
  200: [0.8197, 0.0213, 254.93],
  300: [0.7412, 0.017, 253.94],
  400: [0.6479, 0.0302, 253.33],
  500: [0.5517, 0.0236, 255.0],
  550: [0.4877, 0.0372, 255.7],
  600: [0.4417, 0.0235, 253.07],
  700: [0.3751, 0.0318, 255.72],
  800: [0.2813, 0.0385, 255.07],
  850: [0.2559, 0.0338, 252.62],
  900: [0.2492, 0.0327, 256.31],
  925: [0.232, 0.029, 256.0],
  950: [0.2152, 0.0273, 255.82],
  975: [0.1894, 0.0231, 257.29],
  1000: [0.14, 0.018, 258.0],
};

/**
 * Cobalt: harbour blue for interaction, active navigation, CTAs, and focus.
 * 600 is light-mode #205dc4; 700 is hover #144694; 300 is dark-mode #88b9ff.
 */
export const cobalt = {
  50: [0.9649, 0.0125, 255.51],
  100: [0.92, 0.035, 256],
  200: [0.8618, 0.0687, 256.61],
  300: [0.7786, 0.1135, 257.31],
  400: [0.675, 0.15, 258.5],
  500: [0.58, 0.168, 259.5],
  600: [0.5014, 0.173, 260.4],
  700: [0.4103, 0.139, 259.53],
  800: [0.34, 0.095, 259],
  900: [0.2881, 0.0574, 257.97],
};

/** Amber: photo-chemical, the colour of edge print and notice markers. */
export const amber = {
  50: [0.972, 0.022, 85],
  100: [0.935, 0.05, 82],
  200: [0.875, 0.09, 78],
  300: [0.815, 0.12, 75],
  400: [0.761, 0.1415, 72.15],
  500: [0.685, 0.135, 68],
  600: [0.595, 0.12, 67],
  700: [0.509, 0.102, 70],
  800: [0.42, 0.08, 68],
  900: [0.33, 0.06, 66],
};

/** Sage: taxonomy (categories, tags, kinds), distinct from action (cobalt) and notice (amber). */
export const sage = {
  50: [0.97, 0.01, 128],
  100: [0.93, 0.022, 128],
  200: [0.86, 0.038, 127],
  300: [0.742, 0.055, 124],
  400: [0.65, 0.058, 126],
  500: [0.59, 0.057, 128],
  600: [0.539, 0.054, 130],
  700: [0.45, 0.048, 131],
  800: [0.36, 0.04, 132],
  900: [0.27, 0.03, 133],
};

/** True black, for the dark theme's shadows only. */
export const voidBlack = [0, 0, 0];

export const RAMPS = { paper, cobalt, amber, sage };

/* ------------------------------------------------------------------ *
 * 2. Semantics - what each colour is for, per theme
 * ------------------------------------------------------------------ */

export const ROLES = {
  ground: 'the page background, crisp paper in light and midnight navy in dark',
  surface: 'a sheet on the page: cards, panels, popovers, dialogs',
  hero: 'the warm banner surface and editorial callout backdrop',
  sunken: 'a well in the page: code blocks, inputs, empty frames',
  ink: 'primary text',
  muted: 'secondary text that must still be read',
  faint: 'large or decorative text and glyphs only, never body copy',
  line: 'hairlines, frames, ticks',
  'line-strong': 'a rule that carries structure and has to be seen (dividers, ticks)',
  accent: 'interaction: links, the current page, focus, primary actions',
  'accent-hover': 'the accent under the pointer',
  'accent-ink': 'text on an accent fill',
  'accent-soft': 'an accent wash behind text: hovered rows, selections',
  signal: 'notice: markers and badges as fills',
  'signal-text': 'notice, legible as text',
  'signal-soft': 'a notice wash behind text',
  secondary: 'taxonomy: categories, tags, kinds',
  'secondary-soft': 'a taxonomy wash behind text',
  focus: 'the focus ring',
  shadow: 'the colour shadows are mixed from',
  film: 'the reel film base',
  'film-hole': 'the reel perforations',
};

export const THEMES = {
  light: {
    ground: 'paper.50',
    surface: 'paper.25',
    hero: 'paper.75',
    sunken: 'paper.75',
    ink: 'paper.850',
    muted: 'paper.600',
    faint: 'paper.500',
    line: 'paper.150',
    'line-strong': 'paper.300',
    accent: 'cobalt.600',
    'accent-hover': 'cobalt.700',
    'accent-ink': 'paper.0',
    'accent-soft': 'cobalt.50',
    signal: 'amber.400',
    'signal-text': 'amber.700',
    'signal-soft': 'amber.50',
    secondary: 'sage.600',
    'secondary-soft': 'sage.50',
    focus: 'cobalt.600',
    shadow: 'paper.850',
    film: 'paper.925',
    'film-hole': 'paper.50',
  },
  dark: {
    ground: 'paper.950',
    surface: 'paper.900',
    hero: 'paper.800',
    sunken: 'paper.975',
    ink: 'paper.100',
    muted: 'paper.200',
    faint: 'paper.400',
    line: 'paper.700',
    'line-strong': 'paper.550',
    accent: 'cobalt.300',
    'accent-hover': 'cobalt.200',
    'accent-ink': 'paper.950',
    'accent-soft': 'cobalt.900',
    signal: 'amber.400',
    'signal-text': 'amber.400',
    'signal-soft': 'amber.900',
    secondary: 'sage.300',
    'secondary-soft': 'sage.900',
    focus: 'cobalt.300',
    shadow: 'void',
    film: 'paper.1000',
    'film-hole': 'paper.700',
  },
};

export const PRINT = {
  ground: [1, 0, 0],
  surface: [1, 0, 0],
  hero: [0.97, 0, 0],
  ink: [0.18, 0, 0],
  muted: [0.37, 0, 0],
  line: [0.89, 0, 0],
  accent: [0.38, 0.14, 265],
  'signal-text': [0.44, 0.09, 70],
  secondary: [0.32, 0, 0],
};

export const LEVELS = { text: 4.5, large: 3, rule: 1.8 };

export const PAIRS = [
  ['ink', 'ground', 'text'],
  ['ink', 'surface', 'text'],
  ['ink', 'hero', 'text'],
  ['ink', 'sunken', 'text'],
  ['muted', 'ground', 'text'],
  ['muted', 'surface', 'text'],
  ['muted', 'hero', 'text'],
  ['muted', 'sunken', 'text'],
  ['accent', 'ground', 'text'],
  ['accent', 'surface', 'text'],
  ['accent', 'hero', 'text'],
  ['accent', 'accent-soft', 'text'],
  ['accent-ink', 'accent', 'text'],
  ['signal-text', 'ground', 'text'],
  ['signal-text', 'surface', 'text'],
  ['signal-text', 'signal-soft', 'text'],
  ['secondary', 'ground', 'text'],
  ['secondary', 'surface', 'text'],
  ['secondary', 'secondary-soft', 'text'],
  ['faint', 'ground', 'large'],
  ['faint', 'surface', 'large'],
  ['line-strong', 'ground', 'rule'],
  ['focus', 'ground', 'large'],
  ['focus', 'surface', 'large'],
];

/** Resolve 'paper.50' (or 'void') to its OKLCH triple. */
export function resolve(ref) {
  if (ref === 'void') return voidBlack;
  const [ramp, step] = ref.split('.');
  const lch = RAMPS[ramp]?.[step];
  if (!lch) throw new Error(`unknown colour primitive: ${ref}`);
  return lch;
}

/* ------------------------------------------------------------------ *
 * 3. Scales
 * ------------------------------------------------------------------ */

export const FONTS = {
  display: '"Newsreader Variable", "Newsreader", Georgia, "Noto Serif TC", "Songti TC", serif',
  sans: '"DM Sans Variable", "DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, Consolas, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", monospace',
};

export const TYPE = {
  display: { size: 'clamp(2.85rem, 6.65vw, 6rem)', leading: 1.04, tracking: '-0.055em', use: 'the banner headline' },
  title: { size: 'clamp(2.5rem, 5vw, 4.875rem)', leading: 1.08, tracking: '-0.05em', use: 'a page h1' },
  section: { size: 'clamp(2.1rem, 3.3vw, 3rem)', leading: 1.1, tracking: '-0.047em', use: 'a section h2' },
  quote: { size: 'clamp(1.45rem, 1.2rem + 0.9vw, 1.85rem)', leading: 1.38, tracking: '-0.02em', use: 'a pull-quote, in italic' },
  turn: { size: 'clamp(1.5rem, 1.1rem + 1.8vw, 2.5rem)', leading: 1.12, tracking: '-0.03em', use: 'the italic turn after a display line' },
  heading: { size: 'clamp(1.375rem, 2vw, 1.875rem)', leading: 1.15, tracking: '-0.035em', use: 'a card or panel title' },
  subhead: { size: '1.1875rem', leading: 1.35, tracking: '-0.02em', use: 'a row or prose subheading' },
  lede: { size: 'clamp(1.125rem, 1.48vw, 1.375rem)', leading: 1.55, tracking: '-0.025em', use: 'the paragraph under a title' },
  prose: { size: '1.125rem', leading: 1.78, tracking: '-0.004em', use: 'a reflection, read at length' },
  body: { size: '1rem', leading: 1.65, tracking: '0em', use: 'interface text' },
  small: { size: '0.875rem', leading: 1.55, tracking: '0em', use: 'summaries, captions, metadata' },
  label: { size: '0.75rem', leading: 1.55, tracking: '0.05em', use: 'the index rail: dates, codes, kinds' },
  micro: { size: '0.625rem', leading: 1.4, tracking: '0.1em', use: 'edge print on the reel, ticks' },
};

export const MEASURE = {
  prose: '65ch',
  lede: '56ch',
  quote: '46ch',
  tight: '44ch',
  narrow: '28ch',
};

export const SPACE = {
  '3xs': '0.25rem',
  '2xs': '0.5rem',
  xs: 'clamp(0.75rem, 0.72rem + 0.12vw, 0.8125rem)',
  s: 'clamp(1rem, 0.95rem + 0.22vw, 1.125rem)',
  m: 'clamp(1.5rem, 1.4rem + 0.43vw, 1.75rem)',
  l: 'clamp(2rem, 1.85rem + 0.65vw, 2.5rem)',
  xl: 'clamp(2.75rem, 2.5rem + 1.1vw, 3.875rem)',
  '2xl': 'clamp(3.5rem, 3.2rem + 1.75vw, 5.25rem)',
  section: 'clamp(2.75rem, 4.1vw, 3.875rem)',
};

export const RADIUS = {
  hair: '2px',
  print: '1.0625rem',
  chip: '0.625rem',
  card: '1.125rem',
  pane: '1.625rem',
  pill: '999px',
};

export const ELEVATION = {
  sheet: [
    [0, 1, 2, 0, 0.04],
    [0, 2, 6, -2, 0.06],
  ],
  rest: [
    [0, 1, 3, 0, 0.06],
    [0, 10, 24, -18, 0.22],
  ],
  lift: [
    [0, 2, 5, -2, 0.07],
    [0, 16, 34, -20, 0.24],
  ],
  float: [
    [0, 4, 12, -4, 0.08],
    [0, 18, 48, -12, 0.18],
  ],
  overlay: [
    [0, 6, 16, -4, 0.12],
    [0, 32, 72, -24, 0.34],
  ],
};
export const SHADOW_K = { light: 1, dark: 2.2 };
export const EDGE_LIGHT = { light: 0.4, dark: 0.07 };

export const EASE = {
  settle: ['cubic-bezier(0.16, 1, 0.3, 1)', 'arrives fast and settles long: underlines, sheen, covers easing in'],
  snap: ['cubic-bezier(0.2, 0.6, 0.2, 1)', 'answers the hand: press, lift, header tucking away'],
  glide: ['cubic-bezier(0.2, 0.75, 0.25, 1)', 'paper moving: cards fanning, pages arriving'],
  depart: ['cubic-bezier(0.45, 0, 0.8, 0.35)', 'accelerating away: outgoing pages receding'],
  carry: ['cubic-bezier(0.45, 0, 0.15, 1)', 'a picture carried from page to page'],
  'carry-light': ['cubic-bezier(0.3, 0, 0.1, 1)', 'words carried from page to page: lighter, quicker off the mark'],
};

export const DURATION = {
  tap: ['120ms', 'press feedback'],
  quick: ['200ms', 'colour changing, a small fade'],
  brisk: ['300ms', 'a control moving: lift, header tucking away'],
  move: ['400ms', 'something drawing or travelling: underline, arrow, shadow'],
  paper: ['500ms', 'image hover zoom, cards fanning'],
  settle: ['900ms', 'a slow settle: cover easing in, sheen crossing'],
  draw: ['1200ms', 'a rule drawing itself across a section'],
};

/** Subtle page wash so inner pages keep a gentle ambient tone without muddying the crisp paper. */
export const WASH = { light: 0.035, dark: 0.06, saturation: '30%', lightness: '54%' };

/** Crisp clean editorial paper matching the harbour redesign (tile kept for build compatibility). */
export const GRAIN = { light: 0, dark: 0, tile: '180px' };
