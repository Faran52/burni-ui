import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The strip and its panels stack; the strip itself is the shared track.
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    alignItems: 'flex-start',
  },
  panel: {
    alignSelf: 'stretch',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
    outlineOffset: '2px',
  },
});
