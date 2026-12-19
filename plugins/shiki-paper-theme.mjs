/**
 * Syntax themes built from the site's own palette.
 *
 * Off-the-shelf Shiki themes fail WCAG AA on our warm hero/code surface (#f9f3e4)
 * and dark harbour surface (#1c2a3c). Token colours are synced to src/design/tokens.mjs
 * so every role clears 4.5:1 against its container in both themes (enforced by
 * tests/code-theme.test.ts).
 */

/** Palette pairs, synced with src/design/tokens.mjs. */
export const PAPER_PALETTE = {
  light: {
    surface: '#f9f3e4', // --color-hero / --color-sunken
    ink: '#172433', //     --color-ink
    muted: '#4a5460', //   --color-muted
    accent: '#205dc4', //  --color-accent
    signal: '#8a5a14', //  --color-signal-text
  },
  dark: {
    surface: '#1c2a3c', // --color-hero (dark)
    ink: '#f7f3ea', //     --color-ink (dark)
    muted: '#bbc5d2', //   --color-muted (dark)
    accent: '#88b9ff', //  --color-accent (dark)
    signal: '#e8a13a', //  --color-signal-text (dark)
  },
};

const SCOPES = [
  { role: 'muted', scope: ['comment', 'punctuation.definition.comment'] },
  {
    role: 'accent',
    scope: [
      'keyword',
      'keyword.control',
      'keyword.operator',
      'storage',
      'storage.type',
      'entity.name.function',
      'support.function',
      'variable.function',
    ],
  },
  {
    role: 'signal',
    scope: [
      'string',
      'string.quoted',
      'constant.numeric',
      'constant.language',
      'constant.character',
    ],
  },
];

const build = (name, p) => ({
  name,
  type: name === 'paper-dark' ? 'dark' : 'light',
  colors: { 'editor.foreground': p.ink, 'editor.background': p.surface },
  settings: [
    { settings: { foreground: p.ink, background: p.surface } },
    ...SCOPES.map(({ role, scope }) => ({ scope, settings: { foreground: p[role] } })),
  ],
});

export const paperLight = build('paper-light', PAPER_PALETTE.light);
export const paperDark = build('paper-dark', PAPER_PALETTE.dark);

/** Token colours that must stay legible on each surface (used by the test). */
export const TOKEN_ROLES = ['ink', 'muted', 'accent', 'signal'];
