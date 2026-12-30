import * as stylex from '@stylexjs/stylex';

import type { StyleArg } from '@types';

const fadeOut = stylex.keyframes({
  to: {
    opacity: 0,
  },
});

// On the panel and never the positioner, whose `transform` is its position: Transforms L2 applies
// `scale` first, so it would multiply the placement.
const popIn = stylex.keyframes({
  from: {
    scale: '.96',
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
    scale: '.98',
  },
});

const slabOut = stylex.keyframes({
  from: {
    opacity: 1,
    scale: '1',
  },
  to: {
    opacity: 0,
    scale: '.98',
  },
});

export const surface = stylex.create({
  glass: {
    'position': 'relative',
    'isolation': 'isolate',
    // Zag's popper copies this onto the positioner it owns, so the level is authored here.
    'zIndex': 60,
    '--glass-fill': {
      'default': 'color-mix(in srgb, var(--glass) var(--glass-opacity), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--popover)',
      '@media (prefers-contrast: more)': 'var(--popover)',
    },
    // Its own, or a pane inside another takes the bend of that one's size.
    '--glass-bend': 'opacity(1)',
    // Without the bend, for the arrow, which has an edge of its own.
    '--glass-haze': {
      'default': 'blur(var(--glass-blur)) saturate(var(--glass-sat)) brightness(var(--glass-lift))',
      '@media (prefers-reduced-transparency: reduce)': 'none',
      '@media (prefers-contrast: more)': 'none',
    },
    '--glass-filter': {
      'default': 'var(--glass-haze) var(--glass-bend)',
      '@media (prefers-reduced-transparency: reduce)': 'none',
      '@media (prefers-contrast: more)': 'none',
    },
    '--foreground-2': {
      'default': 'var(--glass-foreground-2)',
      '@media (prefers-reduced-transparency: reduce)': 'inherit',
      '@media (prefers-contrast: more)': 'inherit',
    },
    '--muted-foreground': {
      'default': 'var(--glass-muted-foreground)',
      '@media (prefers-reduced-transparency: reduce)': 'inherit',
      '@media (prefers-contrast: more)': 'inherit',
    },
    'backgroundColor': 'var(--glass-fill)',
    'boxShadow': 'var(--shadow-panel)',
    'backdropFilter': 'var(--glass-filter)',
    // Over the rows, whose own fill would otherwise cover the light on the edge.
    '::after': {
      boxShadow: 'var(--rim)',
      borderRadius: 'inherit',
      content: '""',
      display: {
        'default': 'block',
        '@media (prefers-reduced-transparency: reduce)': 'none',
      },
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
      zIndex: 1,
    },
  },
  // An arrowed panel keeps no filter of its own, or it is a backdrop root and its arrow cannot be glass.
  glassBehind: {
    'backgroundColor': 'transparent',
    'backdropFilter': 'none',
    '::before': {
      backdropFilter: 'var(--glass-filter)',
      backgroundColor: 'var(--glass-fill)',
      borderRadius: 'inherit',
      content: '""',
      inset: 0,
      pointerEvents: 'none',
      position: 'absolute',
      zIndex: -1,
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
    // Popper marks this panel or the list inside it; a dialog has none and falls back to its centre.
    transformOrigin: {
      'default': 'center top',
      ':is([data-placement^="top"], :has([data-placement^="top"]))': 'center bottom',
      ':is([data-placement^="left"], :has([data-placement^="left"]))': 'right center',
      ':is([data-placement^="right"], :has([data-placement^="right"]))': 'left center',
    },
  },
  // Popper's start and end follow the direction, so each has its own.
  corner: {
    transformOrigin: {
      'default': 'left top',
      ':has([data-placement="bottom-end"], [data-placement="left-start"])': 'right top',
      ':has([data-placement="top-start"], [data-placement="right-end"])': 'left bottom',
      ':has([data-placement="top-end"], [data-placement="left-end"])': 'right bottom',
    },
  },
  cornerRtl: {
    transformOrigin: {
      'default': 'right top',
      ':has([data-placement="bottom-end"], [data-placement="right-start"])': 'left top',
      ':has([data-placement="top-start"], [data-placement="left-end"])': 'right bottom',
      ':has([data-placement="top-end"], [data-placement="right-end"])': 'left bottom',
    },
  },
  // As wide as its control, where the pop would carry the far edge too far.
  wide: {
    animationName: {
      'default': slabIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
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
  // Popper writes the origin in the same pass as the position; it is exact only where the arrow part is drawn.
  arrowed: {
    'transformOrigin': 'var(--transform-origin)',
    '--arrow-size': '12px',
    // Half the wedge from the origin (gutter plus half the arrow out) to the inner edge of the arrow's stroke.
    '--rim-gap': 'atan2(7px, 16px)',
    '--rim-dir': {
      'default': '180deg',
      ':is([data-placement^="top"])': '0deg',
      ':is([data-placement^="left"])': '270deg',
      ':is([data-placement^="right"])': '90deg',
    },
    '--arrow-rim': {
      'default': 'rgb(var(--veil) / .14)',
      ':is([data-placement^="top"])': 'rgb(var(--veil) / .1)',
      ':is([data-placement^="left"])': 'rgb(var(--veil) / .1)',
      ':is([data-placement^="right"])': 'rgb(var(--veil) / .14)',
      '@media (prefers-reduced-transparency: reduce)': 'transparent',
    },
    '::after': {
      mask: `linear-gradient(var(--rim-dir), transparent 2px, #000 0) add,
        conic-gradient(from calc(var(--rim-dir) - var(--rim-gap) - 1deg) at var(--transform-origin, center),
        #000 0, transparent 1deg calc(2 * var(--rim-gap) + 1deg), #000 calc(2 * var(--rim-gap) + 2deg))`,
    },
  },
  arrowedSmall: {
    '--arrow-size': '8px',
    '--rim-gap': 'atan2(4.2px, 12px)',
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
      ':is([data-placement^="top"], :has([data-placement^="top"]))': 'center bottom',
      ':is([data-placement^="left"], :has([data-placement^="left"]))': 'right center',
      ':is([data-placement^="right"], :has([data-placement^="right"]))': 'left center',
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
  // The fade above makes an ancestor a backdrop root, so say the filter is off rather than
  // letting it flash off on the first frame of every close.
  leaving: {
    'backdropFilter': 'none',
    '--glass-haze': 'none',
    '--glass-filter': 'none',
  },
  // Not a degraded glass: the ramp the kit already ships, so the fallback is a design someone
  // would choose. Named flat because it makes no claim about opacity.
  flat: {
    'backgroundColor': 'var(--popover)',
    'boxShadow': 'inset 0 0 0 1px var(--raised)',
    'backdropFilter': 'none',
    '--foreground-2': null,
    '--muted-foreground': null,
    '--glass-haze': 'none',
    '--glass-filter': 'none',
    '::before': {
      display: 'none',
    },
    '::after': {
      display: 'none',
    },
  },
  // Rows run out under the edge they leave by, only as far as there is more to scroll to.
  scrollEdges: {
    maskImage: `linear-gradient(to bottom,
      transparent, #000 min(16px, var(--scroll-area-overflow-y-start, 0px)),
      #000 calc(100% - min(16px, var(--scroll-area-overflow-y-end, 0px))), transparent)`,
    scrollPaddingBlock: '16px',
  },
  arrow: {
    '--arrow-background': 'var(--glass-fill)',
  },
  arrowFlat: {
    '--arrow-background': 'var(--popover)',
  },
  // Only the outward half on glass; an opaque tip reaches 3px in to cover the ring under its base.
  arrowTip: {
    boxSizing: 'border-box',
    clipPath: {
      'default': 'polygon(0 0, 100% 0, 0 100%)',
      '@media (prefers-reduced-transparency: reduce)': 'polygon(0 0, 100% 0, 100% 3px, 3px 100%, 0 100%)',
      '@media (prefers-contrast: more)': 'polygon(0 0, 100% 0, 100% 3px, 3px 100%, 0 100%)',
    },
    borderTopWidth: '1px',
    borderTopStyle: 'solid',
    borderTopColor: 'var(--arrow-rim)',
    borderLeftWidth: '1px',
    borderLeftStyle: 'solid',
    borderLeftColor: 'var(--arrow-rim)',
    backdropFilter: 'var(--glass-haze, none)',
  },
  arrowTipFlat: {
    clipPath: 'polygon(0 0, 100% 0, 100% 3px, 3px 100%, 0 100%)',
    borderTopColor: 'var(--raised)',
    borderLeftColor: 'var(--raised)',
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

export const arrowedSurface = (flat: boolean, exiting: boolean): readonly StyleArg[] => {
  return [
    surface.glass,
    surface.glassBehind,
    flat && surface.flat,
    exiting ? surface.popGone : surface.pop,
    exiting && surface.leaving,
    surface.arrowed,
  ];
};
