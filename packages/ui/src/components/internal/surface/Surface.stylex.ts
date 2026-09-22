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

/**
 * On the panel and never the positioner, whose `transform` is its position: Transforms L2 applies
 * `scale` first, so it would multiply the placement. No opacity either, at any frame: below 1 it
 * makes a backdrop root, and a backdrop root leaves `backdrop-filter` nothing to filter.
 */
const popIn = stylex.keyframes({
  from: {
    scale: '.92',
  },
  to: {
    scale: '1',
  },
});

/* Six percent of a 190px menu is eleven pixels and of a 440px dialog is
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
    // A directional catch, never a uniform ring: an even border reads as a sticker outline.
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
  // CSS rather than JS: presence completes on `animationend`, which a spring never fires.
  pop: {
    animationName: {
      'default': popIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
    /**
     * Popper writes the origin; a dialog has no popper, and the fallback is its own centre.
     * `data-placement`, not `api.placement`, which is in no published Api, nor popper's
     * `--transform-origin`, which is a point under the trigger rather than on the panel's midline.
     */
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"])': 'center bottom',
      ':is([data-placement^="left"])': 'right center',
      ':is([data-placement^="right"])': 'left center',
    },
  },
  slab: {
    animationName: {
      'default': slabIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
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
  fade: {
    animationName: {
      'default': fadeIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-pop)',
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
  // The fade above makes an ancestor a backdrop root, so say the filter is off rather than
  // letting it flash off on the first frame of every close.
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

// A popup surface, in the order the three of them need: glass unless the tier is flat, arriving or
// leaving, and `leaving` last because it drops the filter for the duration of the fade.
export const popSurface = (flat: boolean, exiting: boolean): readonly StyleArg[] => {
  return [
    surface.glass,
    flat && surface.flat,
    exiting ? surface.popGone : surface.pop,
    exiting && surface.leaving,
  ];
};
