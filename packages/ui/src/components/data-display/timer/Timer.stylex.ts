import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    gap: '16px',
    alignItems: 'center',
    justifySelf: 'start',
  },
  time: {
    fontSize: 'var(--text-metric)',
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    color: 'var(--foreground)',
  },
  controls: {
    display: 'flex',
    gap: '6px',
  },
  // Start, Pause and Resume take turns on one button, which holds its width.
  action: {
    minWidth: '84px',
  },
  word: {
    display: 'block',
  },
});
