import * as stylex from '@stylexjs/stylex';

// The field is DateInput's and the month is Calendar's. This is the button and the popup between them.
export const styles = stylex.create({
  trigger: {
    display: 'flex',
    flex: 'none',
    padding: '4px',
    marginInlineStart: 'auto',
    marginInlineEnd: '-4px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-xs)',
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '1px',
  },
  triggerOpen: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
  },
  // In the middle, which a dialog that never grows can be, and as wide as its month.
  scrim: {
    alignItems: 'center',
    paddingTop: '16px',
  },
  dialog: {
    width: 'min-content',
  },
  panel: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    gap: '8px',
    padding: '12px',
    borderRadius: 'var(--radius-lg)',
    outlineStyle: 'none',
  },
  // The time stands beside the month, and under it where there is no room for both.
  dayTime: {
    display: 'flex',
    flexDirection: {
      'default': 'row',
      '@media (max-width: 480px)': 'column',
    },
    gap: '12px',
  },
  day: {
    display: 'grid',
    gap: '8px',
    marginInline: 'auto',
  },
  time: {
    boxSizing: 'content-box',
    height: {
      'default': '252px',
      '@media (max-width: 480px)': '132px',
    },
    paddingBlockStart: {
      'default': 0,
      '@media (max-width: 480px)': '8px',
    },
    paddingInlineStart: {
      'default': '8px',
      '@media (max-width: 480px)': 0,
    },
    borderBlockStartColor: 'rgb(var(--veil) / .08)',
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: {
      'default': 0,
      '@media (max-width: 480px)': '1px',
    },
    borderInlineStartColor: 'rgb(var(--veil) / .08)',
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: {
      'default': '1px',
      '@media (max-width: 480px)': 0,
    },
  },
});
