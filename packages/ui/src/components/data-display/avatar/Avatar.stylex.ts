import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    'position': 'relative',
    'display': 'inline-flex',
    'flex': 'none',
    'alignItems': 'center',
    'justifyContent': 'center',
    'overflow': 'hidden',
    'backgroundColor': 'var(--muted)',
    'borderRadius': '999px',
    'userSelect': 'none',
    // Over the picture too, whose own edge can be the colour of the page.
    '::after': {
      borderRadius: 'inherit',
      boxShadow: 'inset 0 0 0 1px rgb(var(--veil) / .1)',
      content: '""',
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
    },
  },
  image: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: {
      'default': 1,
      '@starting-style': 0,
    },
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  fallback: {
    display: 'block',
    fontWeight: 500,
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.02em',
    whiteSpace: 'nowrap',
    // Held until the picture has faded in over it.
    visibility: {
      'default': 'visible',
      ':is([aria-hidden="true"])': 'hidden',
    },
    transition: {
      'default': 'visibility var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  sm: {
    width: '20px',
    height: '20px',
    fontSize: 'var(--text-eyebrow)',
  },
  md: {
    width: '28px',
    height: '28px',
    fontSize: 'var(--text-figure)',
  },
  lg: {
    width: '40px',
    height: '40px',
    fontSize: 'var(--text-ui)',
  },
});
