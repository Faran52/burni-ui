export type ColourToken = keyof typeof colour;

/*
 * Every value is a role, never a shade. A component asks for --card because it is a card, not
 * because it wants #1c2025, which is what lets a consumer retheme by redeclaring thirty
 * properties rather than by overriding three hundred rules.
 */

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
  recess: '#0d1116',
  code: '#0f1318',
} as const;

export const lines = {
  border: '#373b40',
  input: '#373b40',
  /* Softer than a border. A rule between rows separates; a border divides. */
  hair: '#262a2f',
} as const;

export const text = {
  /* Five steps, each a role rather than a shade. */
  'foreground': '#e9edf2',
  'foreground-2': '#c5cbd2',
  'muted-foreground': '#949aa1',
  'faint': '#757a80',
  'dim': '#585d63',
} as const;

/*
 * The accent is the reader's to change, so nothing may depend on its hue to carry meaning, and
 * it is bounded from both sides. Every candidate has to clear both:
 *
 *   white label on the accent   >= 4.5   (WCAG AA for body text)
 *   focus ring on --card        >= 3.0   (WCAG AA for a non-text indicator)
 *
 * #4c8dd9 was the first pick and failed the first test at 3.43. #1a6fe0 clears both at 4.78 and
 * 3.43 respectively, and a bar on --recess at 3.96.
 */
export const accents = {
  'primary': '#1a6fe0',
  'primary-foreground': '#ffffff',
  'ring': 'var(--primary)',
} as const;

export const status = {
  ok: '#2aa198',
  warn: '#d9a441',
  destructive: '#d9614c',
} as const;

/*
 * The well. A recess is a relative darkening, one step down from whatever contains it, never an
 * absolute colour: --recess at full strength is a near-black hole punched through a translucent
 * surface. This is the one deliberate use of alpha, and it is correct because a field is supposed
 * to track its container. What must never be alpha is a component's own identity, which is why a
 * segmented pill and a button fill are opaque role tokens.
 */
export const wells = {
  'sink': 'rgb(0 0 0 / .18)',
  'sink-deep': 'rgb(0 0 0 / .32)',
} as const;

export const colour = {
  ...surfaces,
  ...lines,
  ...text,
  ...accents,
  ...status,
  ...wells,
} as const;
