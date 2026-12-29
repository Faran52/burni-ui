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
    outlineOffset: '1px',
  },
  triggerOpen: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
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
});
