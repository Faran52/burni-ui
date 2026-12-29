import * as stylex from '@stylexjs/stylex';

// `data-state` is the machine's own attribute, so the pressed look needs no second prop.
export const styles = stylex.create({
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    alignItems: 'flex-start',
  },
  root: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '28px',
    minHeight: '28px',
    paddingBlock: '5px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    fontWeight: 500,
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
      ':active': 'var(--muted)',
    },
    borderRadius: 'var(--radius-md)',
    boxShadow: {
      'default': 'none',
      ':is([data-state="on"])': 'inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .35)',
    },
    transitionProperty: 'color, background-color, box-shadow',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      ':active': 'calc(var(--motion-fast) / 2)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    outlineOffset: '1px',
  },
  flat: {
    boxShadow: 'none',
  },
  disabled: {
    color: 'var(--faint)',
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
});
