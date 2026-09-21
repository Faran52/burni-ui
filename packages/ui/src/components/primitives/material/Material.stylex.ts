import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'contents',
  },
  surface: {
    'position': 'relative',
    'isolation': 'isolate',
    'backgroundColor': {
      'default': 'color-mix(in oklab, var(--popover) var(--glass-opacity), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--popover)',
      '@media (prefers-contrast: more)': 'var(--popover)',
    },
    'boxShadow': 'var(--shadow-panel)',
    'backdropFilter': {
      'default': 'blur(var(--glass-blur)) saturate(var(--glass-sat)) brightness(var(--glass-lift, 1.04))',
      '@media (prefers-reduced-transparency: reduce)': 'none',
      '@media (prefers-contrast: more)': 'none',
    },
    '::after': {
      backgroundImage: 'var(--rim)',
      borderRadius: 'inherit',
      content: '""',
      display: {
        'default': 'block',
        '@media (prefers-reduced-transparency: reduce)': 'none',
      },
      inset: 0,
      mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
      maskComposite: 'exclude',
      padding: '1px',
      pointerEvents: 'none',
      position: 'absolute',
      zIndex: 1,
    },
  },
  surfaceFlat: {
    'backgroundColor': 'var(--popover)',
    'boxShadow': 'inset 0 0 0 1px var(--raised)',
    'backdropFilter': 'none',
    '::after': {
      display: 'none',
    },
  },
});
