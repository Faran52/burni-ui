import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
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
    color: 'var(--faint)',
  },
  size: {
    flex: 'none',
  },
  pages: {
    display: 'flex',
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
  pageCurrent: {
    cursor: 'default',
  },
  // A step that has nowhere to go keeps its space rather than letting the row reflow under it.
  stepSpent: {
    visibility: 'hidden',
  },
  gap: {
    minWidth: '20px',
    fontSize: 'var(--text-figure)',
    color: 'var(--dim)',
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
