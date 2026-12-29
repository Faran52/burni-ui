import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '6px',
  },
  label: {
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
  },
  // A well, not a popup: nothing summoned it, so it takes no glass and no shadow of its own.
  content: {
    display: 'grid',
    gap: '1px',
    padding: '5px',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--sink-edge)',
    outlineOffset: '2px',
  },
  bound: (maxHeight: string) => ({
    maxHeight,
  }),
  disabled: {
    opacity: 'var(--field-fade, .55)',
  },
  group: {
    display: 'grid',
    gap: '1px',
  },
});
