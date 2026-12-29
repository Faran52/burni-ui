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
  well: {
    overflow: 'hidden',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--sink-edge)',
    // The rows scroll under a mask, which would take a ring of their own with it.
    outlineWidth: '2px',
    outlineOffset: '2px',
    outlineStyle: {
      'default': 'none',
      ':has([role="listbox"]:focus-visible)': 'solid',
    },
    outlineColor: 'color-mix(in oklab, var(--ring) 75%, transparent)',
  },
  content: {
    padding: '5px',
    outlineStyle: 'none',
    overscrollBehavior: 'contain',
  },
  rows: {
    display: 'grid',
    gap: '1px',
  },
  disabled: {
    opacity: 'var(--field-fade, .55)',
  },
  group: {
    display: 'grid',
    gap: '1px',
  },
});
