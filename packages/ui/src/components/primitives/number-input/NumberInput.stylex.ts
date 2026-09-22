import * as stylex from '@stylexjs/stylex';

// The shell is internal/field, the same box Input draws. This is only the stepper column.
export const styles = stylex.create({
  shell: {
    paddingInlineEnd: '5px',
  },
  control: {
    fontVariantNumeric: 'tabular-nums',
  },
  steppers: {
    display: 'grid',
    flex: 'none',
    gap: '1px',
  },
  step: {
    display: 'grid',
    placeItems: 'center',
    width: '18px',
    height: '13px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
      ':disabled': 'var(--dim)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      ':disabled': 'transparent',
    },
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '1px',
  },
});
