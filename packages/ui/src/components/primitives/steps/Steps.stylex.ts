import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '14px',
  },
  list: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  listVertical: {
    flexDirection: 'column',
    gap: 0,
    alignItems: 'stretch',
  },
  item: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
  },
  // Grows from its content, not from zero, so every bar takes the same share of the room left.
  itemStretched: {
    flexGrow: '1',
    flexShrink: '1',
    flexBasis: 'auto',
  },
  itemVertical: {
    flexDirection: 'column',
    gap: 0,
    alignItems: 'flex-start',
  },
  trigger: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
    padding: '4px',
    font: 'inherit',
    textAlign: 'start',
    borderRadius: 'var(--radius-md)',
    outlineOffset: '1px',
  },
  triggerLinear: {
    cursor: 'default',
  },
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '22px',
    height: '22px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    backgroundColor: 'var(--sink)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markCurrent: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
    boxShadow: 'inset 0 0 0 1px var(--ring)',
  },
  markComplete: {
    color: 'var(--primary-foreground)',
    backgroundColor: 'var(--primary)',
    boxShadow: 'none',
  },
  text: {
    display: 'grid',
    minWidth: 0,
  },
  title: {
    overflow: 'hidden',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  titleCurrent: {
    color: 'var(--foreground)',
  },
  note: {
    overflow: 'hidden',
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  separator: {
    flex: '1',
    minWidth: '16px',
    height: '1px',
    backgroundColor: 'var(--hair)',
  },
  separatorVertical: {
    flex: 'none',
    minWidth: 0,
    width: '1px',
    height: '12px',
    marginBlock: '2px',
    // Centred under the mark: the trigger's 4px padding and half the 22px mark, less half the line.
    marginInlineStart: '14.5px',
  },
  separatorComplete: {
    backgroundColor: 'var(--primary)',
  },
  panel: {
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--foreground-2)',
    outlineOffset: '2px',
  },
  nav: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
  },
  // The machine disables the trigger at either end; this is that fact made visible.
  spent: {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
});
