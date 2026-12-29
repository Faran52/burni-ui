import * as stylex from '@stylexjs/stylex';

// `data-state` is the machine's own attribute, so the pressed look needs no second prop.
export const styles = stylex.create({
  field: {
    display: 'grid',
    gap: '5px',
    justifyItems: 'start',
  },
  root: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    paddingBlock: '5px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': {
        'default': 'var(--foreground-2)',
        ':is([data-state="on"])': 'var(--foreground)',
      },
      ':is([data-state="on"])': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      ':is([data-state="on"])': 'var(--accent)',
    },
    borderRadius: 'var(--radius-sm)',
    boxShadow: {
      'default': 'none',
      ':is([data-state="on"])': 'inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .35)',
    },
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state), box-shadow var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '1px',
  },
  flat: {
    boxShadow: 'none',
  },
  disabled: {
    color: 'var(--faint)',
    pointerEvents: 'none',
    opacity: 0.5,
  },
});
