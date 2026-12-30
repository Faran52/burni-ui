import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    // A flex item refuses to shrink under its content without this, and the strip is wider than a
    // narrow phone before it wraps.
    minWidth: 0,
    gap: '16px',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  start: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  // A fixed measure, so the summary does not shove the size control sideways as the figures grow.
  range: {
    minWidth: '11ch',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
  size: {
    flex: 'none',
  },
  pages: {
    isolation: 'isolate',
    display: 'flex',
    flexWrap: 'wrap',
    minWidth: 0,
    gap: '4px',
    alignItems: 'center',
  },
  // Handed to Button as a style object rather than a class: which atomic rule wins is decided by
  // stylesheet order, so a className from outside cannot override the one Button already set.
  page: {
    minWidth: '28px',
    paddingInline: '6px',
    fontVariantNumeric: 'tabular-nums',
  },
  // The mark behind it is the whole drawing: the page you are on is a state, not a control, and
  // should not look pressable.
  pageCurrent: {
    color: 'var(--foreground)',
    cursor: 'default',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    boxShadow: 'none',
    translate: 'none',
  },
  // Inline text cannot move.
  number: {
    display: 'inline-block',
  },
  // A step that has nowhere to go keeps its space rather than letting the row reflow under it.
  step: {
    transitionProperty: 'opacity, visibility, color, box-shadow',
    transitionDuration: {
      'default': 'var(--motion-fast), var(--motion-fast), var(--motion-hover), var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  stepSpent: {
    visibility: 'hidden',
    opacity: 0,
  },
  // A page's width, not its own. A gap and a number trade places as the window moves, and at two
  // different widths that trade moves every slot after it.
  gap: {
    minWidth: '28px',
    // The dots stand on the line of the text, and are read against the middle of the figures.
    marginBlockStart: '-6px',
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
    textAlign: 'center',
    userSelect: 'none',
  },
  count: {
    paddingInline: '8px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    whiteSpace: 'nowrap',
  },
});
