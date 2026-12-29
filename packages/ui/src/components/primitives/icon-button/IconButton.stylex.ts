import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  base: {
    flex: 'none',
    paddingInline: 0,
  },
  sm: {
    width: '28px',
  },
  md: {
    width: '36px',
  },
  // aria-pressed is not visible, so on has to read as on.
  pressed: {
    color: 'var(--foreground)',
    backgroundColor: {
      'default': 'var(--accent)',
      ':hover': 'color-mix(in oklab, var(--accent) 80%, var(--lift))',
      ':active': 'var(--muted)',
    },
    backgroundImage: 'none',
    boxShadow: 'var(--shadow-pressed)',
  },
});
