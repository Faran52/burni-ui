import * as stylex from '@stylexjs/stylex';

// The shell is internal/field, the same box Input draws. This is only the stepper column.
export const styles = stylex.create({
  shell: {
    paddingInlineEnd: '4px',
  },
  control: {
    fontVariantNumeric: 'tabular-nums',
    caretColor: 'var(--foreground)',
  },
  steppers: {
    display: 'grid',
    flex: 'none',
    gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
    alignSelf: 'stretch',
    width: '22px',
    marginBlock: '4px',
    backgroundColor: 'rgb(var(--veil) / .07)',
    borderRadius: 'var(--radius-xs)',
  },
  step: {
    display: 'grid',
    placeItems: 'center',
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
      ':disabled': 'var(--dim)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(var(--veil) / .06)',
      ':active': 'rgb(var(--veil) / .16)',
      ':disabled': 'transparent',
    },
    outlineOffset: '1px',
    transitionProperty: 'color, background-color, opacity',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      ':active': 'var(--motion-dismiss)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    opacity: {
      'default': 1,
      ':disabled': 0.6,
    },
  },
  up: {
    borderStartStartRadius: 'var(--radius-xs)',
    borderStartEndRadius: 'var(--radius-xs)',
  },
  // The line lies over the lower half, so the two are of one height on whole pixels.
  down: {
    boxShadow: 'inset 0 1px rgb(var(--veil) / .1)',
    borderEndStartRadius: 'var(--radius-xs)',
    borderEndEndRadius: 'var(--radius-xs)',
  },
  chevron: {
    display: 'flex',
    scale: {
      'default': '1',
      ':is(:active > *)': '.86',
    },
    transition: {
      'default': 'scale var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  chevronUp: {
    rotate: '180deg',
  },
});
