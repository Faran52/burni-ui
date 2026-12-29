import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  panel: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    gap: '8px',
    width: 'max-content',
    maxWidth: 'min(22rem, calc(100vw - 24px))',
    padding: '12px',
    borderRadius: 'var(--radius-lg)',
  },
  // Only the close button is left to draw, so it floats and the text starts at the top beside it.
  headless: {
    paddingInlineEnd: '32px',
  },
  headHidden: {
    position: 'absolute',
    insetBlockStart: '12px',
    insetInlineEnd: '12px',
  },
  head: {
    display: 'flex',
    gap: '10px',
    alignItems: 'start',
    justifyContent: 'space-between',
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-ui)',
    color: 'var(--foreground)',
  },
  note: {
    margin: 0,
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--muted-foreground)',
    textWrap: 'pretty',
  },
  body: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--foreground-2)',
  },
  close: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '20px',
    height: '20px',
    marginInlineStart: 'auto',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    borderRadius: 'var(--radius-sm)',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '1px',
  },
});
