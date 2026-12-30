export type ColourToken = keyof typeof colour;

// Every value is a role, never a shade.

export const surfaces = {
  /* In stacking order. The chrome layer takes glass, the content layer stays flat. */
  background: '#13171c',
  chrome: '#13171c',
  sidebar: '#171b20',
  card: '#1c2025',
  popover: '#23272c',
  muted: '#282c31',
  accent: '#2f3338',
  raised: '#484c51',
  // The chosen one of a track, which stands proud of it.
  mark: '#2f3338',
  recess: '#0d1116',
} as const;

export const lines = {
  border: '#373b40',
  input: '#373b40',
  /* Softer than a border. A rule between rows separates; a border divides. */
  hair: '#262a2f',
} as const;

export const text = {
  /* Five steps, each a role rather than a shade. */
  // `--faint` and `--dim` are for marks, icons and disabled text: neither clears 4.5:1 as text.
  'foreground': '#e9edf2',
  'foreground-2': '#c5cbd2',
  'muted-foreground': '#949aa1',
  'faint': '#757a80',
  'dim': '#585d63',
} as const;

// The accent is the reader's to change, so nothing may depend on its hue to carry meaning, and it
// is bounded from both sides.
export const accents = {
  'primary': '#c2500f',
  'primary-foreground': '#ffffff',
  // The accent as text: the fill itself is 3.8:1 on the page.
  'primary-text': 'color-mix(in oklab, var(--primary) 70%, var(--lift))',
  'ring': 'var(--primary)',
} as const;

export const status = {
  'ok': '#2aa198',
  // As text: the fill is 3.8:1 on its own tint over a popover.
  'ok-text': 'color-mix(in oklab, var(--ok) 85%, var(--lift))',
  'warn': '#d9a441',
  'destructive': '#c93a55',
  // As text: the fill is 2.6:1 on its own tint.
  'destructive-text': 'color-mix(in oklab, var(--destructive) 65%, var(--lift))',
} as const;

// Each clears 4.5:1 on an opaque code well and its tinted lines. Comment is its own grey: `--faint` does not.
export const syntax = {
  'syntax-keyword': '#c4a1ff',
  'syntax-class': '#7cb4ff',
  'syntax-property': '#8fd4ff',
  'syntax-entity': '#4fd1bd',
  'syntax-string': '#a3d977',
  'syntax-sign': 'var(--muted-foreground)',
  'syntax-comment': '#83888e',
} as const;

// The well.
export const wells = {
  'sink': 'rgb(0 0 0 / .18)',
  'sink-deep': 'rgb(0 0 0 / .32)',
} as const;

// What the light does to a surface, whichever way the theme runs.
export const washes = {
  // Channels, for a wash or a rule over any surface: `rgb(var(--veil) / .08)`.
  veil: '255 255 255',
  // What a colour is mixed toward to stand out from the page.
  lift: '#fff',
} as const;

export const colour = {
  ...surfaces,
  ...lines,
  ...text,
  ...accents,
  ...status,
  ...syntax,
  ...wells,
  ...washes,
} as const;
