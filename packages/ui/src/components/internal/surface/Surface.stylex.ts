import * as stylex from '@stylexjs/stylex';

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const fadeOut = stylex.keyframes({
  to: {
    opacity: 0,
  },
});

/*
 * `scale`, never `transform: scale()`.
 *
 * These run on the positioner, and a popper positioner is placed by `transform: translate3d(...)`.
 * A keyframe that writes `transform` replaces that, so the panel leaves its own position and
 * animates from the top-left corner of the page. `scale` is its own property and composes with
 * `transform` rather than replacing it.
 *
 * The opacity is done in the first third. A glass surface at partial opacity is not a surface
 * arriving, it is a thinner material: opacity and the tint are the same channel to the eye, so a
 * long fade reads as the glass being weak and then thickening. It arrives at full strength and
 * the rest of the time is the scale settling.
 */
const popIn = stylex.keyframes({
  from: {
    opacity: 0,
    scale: '.96',
  },
  to: {
    opacity: 1,
    scale: '1',
  },
});

/*
 * A slab is not a popover and does not arrive like one.
 *
 * The opacity is done in the first third, because a glass surface at partial opacity is not a
 * surface arriving, it is a thinner material: opacity and the tint are the same channel to the
 * eye, so a long fade on something this size reads as the glass being weak and then thickening.
 * A popover is small enough and tinted lightly enough that its fade reads as a fade.
 *
 * The scale is smaller too. Four percent of a 190px menu is six pixels; of a 440px dialog it is
 * eighteen, which is a lurch rather than a settle.
 */
const slabIn = stylex.keyframes({
  '0%': {
    opacity: 0,
    scale: '.985',
  },
  '30%': {
    opacity: 1,
  },
  '100%': {
    opacity: 1,
    scale: '1',
  },
});

const slabOut = stylex.keyframes({
  from: {
    opacity: 1,
    scale: '1',
  },
  to: {
    opacity: 0,
    scale: '.985',
  },
});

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
const popOut = stylex.keyframes({
  from: {
    opacity: 1,
    scale: '1',
  },
  to: {
    opacity: 0,
    scale: '.96',
  },
});

export const surface = stylex.create({
  glass: {
    'position': 'relative',
    'isolation': 'isolate',
    // Zag's popper copies this onto the positioner it owns, so the level is authored here.
    'zIndex': 60,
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
  /**
   * The entrance, in CSS rather than JS because Zag asks for it there: its machines write
   * `data-state` and its presence package completes on `animationend`, which a JS spring never
   * fires. Popper writes `--transform-origin` onto the positioner, so the panel grows from the
   * trigger edge rather than from its own centre.
   */
  pop: {
    animationName: {
      'default': popIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
    // Popper writes the origin; a dialog has no popper, and the fallback is its own centre.
    transformOrigin: 'var(--transform-origin, 50% 50%)',
  },
  /*
   * Leaving. A tween rather than a spring, and a CSS animation rather than a JS one, because
   * `@zag-js/presence` completes on `animationend` and a spring never fires it.
   */
  // The slab pair, for a dialog: the same mechanism on its own curve.
  slab: {
    animationName: {
      'default': slabIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
    transformOrigin: 'var(--transform-origin, 50% 50%)',
  },
  slabGone: {
    animationName: {
      'default': slabOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-dismiss)',
    animationTimingFunction: 'var(--motion-dismiss-ease)',
    animationFillMode: 'forwards',
    transformOrigin: 'var(--transform-origin, 50% 50%)',
  },
  popGone: {
    animationName: {
      'default': popOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-dismiss)',
    animationTimingFunction: 'var(--motion-dismiss-ease)',
    animationFillMode: 'forwards',
    transformOrigin: 'var(--transform-origin, 50% 50%)',
  },
  fadeGone: {
    animationName: {
      'default': fadeOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-dismiss)',
    animationTimingFunction: 'var(--motion-dismiss-ease)',
    animationFillMode: 'forwards',
  },
  // The scrim behind a dialog, on the same clock as the panel it darkens.
  fade: {
    animationName: {
      'default': fadeIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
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
