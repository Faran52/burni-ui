import * as stylex from '@stylexjs/stylex';

import type { StyleArg } from '@types';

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
/*
 * THE SCALE LIVES ON THE PANEL, NEVER ON THE POSITIONER.
 *
 * A positioner is placed by `transform: translate3d(var(--x), var(--y), 0)`, and Transforms Level
 * 2 builds the matrix as origin, `translate`, `rotate`, `scale`, `transform`, origin back. The
 * scale is applied before the transform and multiplies it, so a panel placed at x=583 draws at
 * 536 while the scale is at .92 and slides 47 pixels out as it settles. That is the sideways
 * travel, and no origin or duration reaches it: the scale has to be on an element that carries no
 * position, which is the panel.
 *
 * NO OPACITY IN AN ENTRANCE. This is a spec rule, not a preference.
 *
 * `backdrop-filter` filters the pixels behind an element up to the nearest backdrop root, and an
 * element with `opacity` below 1 is a backdrop root. So for every frame an entrance holds the
 * panel, or anything above it, under full opacity, the glass has nothing behind it to filter: the
 * surface is a bare tint over the raw page, and the moment the animation lands on exactly 1 the
 * filter engages and it darkens. That is the whole of "it is see-through and then it is not", and
 * no duration or curve fixes it because the cause is the opacity itself.
 *
 * So the material is at full strength on the first frame and only the scale moves. The scale is
 * bigger and slower than it was, because it is now carrying the entrance on its own.
 *
 * `scale` rather than `transform: scale()`: these run on a popper positioner, which is placed by
 * `transform: translate3d(...)`, and writing that property would replace the position.
 */
const popIn = stylex.keyframes({
  from: {
    scale: '.92',
  },
  to: {
    scale: '1',
  },
});

/* A slab moves less. Six percent of a 190px menu is eleven pixels and of a 440px dialog is
   twenty-six, which is a lurch rather than a settle. */
const slabIn = stylex.keyframes({
  from: {
    scale: '.97',
  },
  to: {
    scale: '1',
  },
});

/* Leaving may fade, because the panel drops its filter for the duration: there is no glass left
   to break, and a surface on its way out is not one anybody is reading through. */
const popOut = stylex.keyframes({
  from: {
    opacity: 1,
    scale: '1',
  },
  to: {
    opacity: 0,
    scale: '.92',
  },
});

const slabOut = stylex.keyframes({
  from: {
    opacity: 1,
    scale: '1',
  },
  to: {
    opacity: 0,
    scale: '.97',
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
    /*
     * The edge it came from, centred along that edge, from `data-placement` on this element.
     *
     * That attribute is the supported surface: Zag's styling guide exposes machine state as
     * `data-*` for styling, and menu and select both list this one. `api.placement` carries the
     * same value at runtime and is in none of the published `Api` interfaces, so reading it means
     * casting into an internal. Zag also offers `--transform-origin`, and it is the wrong shape:
     * it is a point under the trigger, and scaling about a point off the panel's midline slides
     * its centre sideways rather than growing it in place.
     */
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"])': 'center bottom',
      ':is([data-placement^="left"])': 'right center',
      ':is([data-placement^="right"])': 'left center',
    },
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
    /*
     * The edge it came from, centred along that edge, from `data-placement` on this element.
     *
     * That attribute is the supported surface: Zag's styling guide exposes machine state as
     * `data-*` for styling, and menu and select both list this one. `api.placement` carries the
     * same value at runtime and is in none of the published `Api` interfaces, so reading it means
     * casting into an internal. Zag also offers `--transform-origin`, and it is the wrong shape:
     * it is a point under the trigger, and scaling about a point off the panel's midline slides
     * its centre sideways rather than growing it in place.
     */
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"])': 'center bottom',
      ':is([data-placement^="left"])': 'right center',
      ':is([data-placement^="right"])': 'left center',
    },
  },
  slabGone: {
    animationName: {
      'default': slabOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-dismiss)',
    animationTimingFunction: 'var(--motion-dismiss-ease)',
    animationFillMode: 'forwards',
    /*
     * The edge it came from, centred along that edge, from `data-placement` on this element.
     *
     * That attribute is the supported surface: Zag's styling guide exposes machine state as
     * `data-*` for styling, and menu and select both list this one. `api.placement` carries the
     * same value at runtime and is in none of the published `Api` interfaces, so reading it means
     * casting into an internal. Zag also offers `--transform-origin`, and it is the wrong shape:
     * it is a point under the trigger, and scaling about a point off the panel's midline slides
     * its centre sideways rather than growing it in place.
     */
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"])': 'center bottom',
      ':is([data-placement^="left"])': 'right center',
      ':is([data-placement^="right"])': 'left center',
    },
  },
  popGone: {
    animationName: {
      'default': popOut,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-dismiss)',
    animationTimingFunction: 'var(--motion-dismiss-ease)',
    animationFillMode: 'forwards',
    /*
     * The edge it came from, centred along that edge, from `data-placement` on this element.
     *
     * That attribute is the supported surface: Zag's styling guide exposes machine state as
     * `data-*` for styling, and menu and select both list this one. `api.placement` carries the
     * same value at runtime and is in none of the published `Api` interfaces, so reading it means
     * casting into an internal. Zag also offers `--transform-origin`, and it is the wrong shape:
     * it is a point under the trigger, and scaling about a point off the panel's midline slides
     * its centre sideways rather than growing it in place.
     */
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"])': 'center bottom',
      ':is([data-placement^="left"])': 'right center',
      ':is([data-placement^="right"])': 'left center',
    },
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
  /*
   * Worn by the panel while its positioner fades it out. The fade makes an ancestor a backdrop
   * root, so the filter would stop working anyway; turning it off is saying so rather than
   * letting it flash off on the first frame of every close.
   */
  leaving: {
    backdropFilter: 'none',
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

/*
 * A popup surface, in the order the three of them need: glass unless the tier is flat, arriving
 * or leaving, and `leaving` last because it drops the filter for the duration of the fade.
 */
export const popSurface = (flat: boolean, exiting: boolean): readonly StyleArg[] => {
  return [
    surface.glass,
    flat && surface.flat,
    exiting ? surface.popGone : surface.pop,
    exiting && surface.leaving,
  ];
};
