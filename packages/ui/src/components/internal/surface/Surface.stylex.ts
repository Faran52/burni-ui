import * as stylex from '@stylexjs/stylex';

/**
 * The chrome layer, shared by everything that floats: menus, listboxes, dialogs, toasts.
 *
 * It lives here rather than on Material because four components draw it and only one of them is
 * Material. A surface is a material fact, not a component one.
 *
 * Glass is for chrome only. The content layer stays flat, and a Card takes a whisper of the same
 * idea at a third the blur, because it is a sheet and not a slab: put a form on full vibrancy and
 * it is mud.
 */
export const surface = stylex.create({
  glass: {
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
    /*
     * The rim: a directional catch, never a uniform ring. An evenly bright border reads as a
     * sticker outline the moment the fill goes translucent. It runs 180deg because light in this
     * language comes from above, so the whole top edge lights at once and the sides inherit the
     * ramp as it falls.
     */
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
  // Not a degraded glass: the ramp the kit already ships, so the fallback is a design someone
  // would choose. Named flat because it makes no claim about opacity.
  flat: {
    'backgroundColor': 'var(--popover)',
    'boxShadow': 'inset 0 0 0 1px var(--raised)',
    'backdropFilter': 'none',
    '::after': {
      display: 'none',
    },
  },
});
