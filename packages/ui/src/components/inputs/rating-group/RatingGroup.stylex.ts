import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The room between two stars is their own, so a pointer crossing the row never leaves it.
  row: {
    display: 'flex',
    width: 'fit-content',
    marginInline: '-2px',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  item: {
    display: 'grid',
    paddingInline: '2px',
    cursor: 'pointer',
    userSelect: 'none',
    borderRadius: 'var(--radius-sm)',
    WebkitTapHighlightColor: 'transparent',
    scale: {
      'default': null,
      ':active': '.94',
    },
    transition: {
      'default': 'scale var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  itemReadOnly: {
    cursor: 'default',
    scale: '1',
  },
  empty: {
    gridColumnStart: '1',
    gridRowStart: '1',
    color: 'var(--faint)',
  },
  // An outline, since solid red reads as a full rating.
  emptyInvalid: {
    fill: 'none',
    color: 'var(--destructive)',
  },
  // Cut by width, so half a star is its leading half in either direction.
  fill: {
    display: 'flex',
    gridColumnStart: '1',
    gridRowStart: '1',
    width: '100%',
    overflow: 'hidden',
    color: 'var(--primary)',
    opacity: 0,
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease), width 0s var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  fillOn: {
    opacity: 1,
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease), width var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  fillHalf: {
    width: '50%',
  },
});
