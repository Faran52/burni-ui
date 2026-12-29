import * as stylex from '@stylexjs/stylex';

// Registered, or nothing would ease them. The turn is in degrees and goes on past a full one.
export const vars = stylex.defineVars({
  '--burni-clock-turn': stylex.types.number(0),
  '--burni-clock-reach': stylex.types.length('86px'),
  '--burni-clock-bead': stylex.types.length('16px'),
});

const SHOWN = ':is([data-shown])';

export const styles = stylex.create({
  panel: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    padding: '12px',
    borderRadius: 'var(--radius-lg)',
    outlineStyle: 'none',
  },
  // As tall as a month beside it: its head by the month's, and its face by the weeks.
  dial: {
    display: 'grid',
    gridTemplateRows: '28px 216px',
    gap: '8px',
    justifyContent: 'center',
  },
  head: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  time: {
    display: 'flex',
    alignItems: 'center',
    marginInlineStart: '-6px',
    fontSize: '24px',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: '28px',
    letterSpacing: '-.01em',
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  timeEmpty: {
    opacity: 0.45,
  },
  figure: {
    order: {
      'default': 0,
      ':last-of-type': 2,
    },
    height: '28px',
    paddingInline: '6px',
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    cursor: 'pointer',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-sm)',
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  figureSet: {
    color: 'var(--primary-text)',
  },
  // The colon stands on the line of the figures, and to the eye below their middle.
  separator: {
    order: 1,
    color: 'var(--muted-foreground)',
    translate: '0 -2px',
  },
  face: {
    '--burni-clock-x': `calc(108px + ${vars['--burni-clock-reach']} * sin(${vars['--burni-clock-turn']} * 1deg))`,
    '--burni-clock-y': `calc(108px - ${vars['--burni-clock-reach']} * cos(${vars['--burni-clock-turn']} * 1deg))`,
    'position': 'relative',
    'width': '216px',
    'height': '216px',
    'cursor': 'pointer',
    'backgroundColor': 'rgb(var(--veil) / .05)',
    'borderRadius': '50%',
    'transitionProperty': '--burni-clock-turn, --burni-clock-reach, --burni-clock-bead',
    'transitionDuration': {
      'default': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'transitionTimingFunction': 'var(--motion-toggle-ease)',
    'WebkitTapHighlightColor': 'transparent',
  },
  turned: (turn: number) => ({
    [vars['--burni-clock-turn']]: turn,
  }),
  faceInner: {
    [vars['--burni-clock-reach']]: '55px',
  },
  held: {
    [vars['--burni-clock-bead']]: '18px',
    cursor: 'grabbing',
  },
  following: {
    transitionDuration: {
      'default': '0s, var(--motion-toggle), var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
  },
  plain: {
    position: 'absolute',
    inset: 0,
  },
  numbers: {
    position: 'absolute',
    inset: 0,
    transition: {
      'default': `opacity var(--motion-toggle) var(--motion-toggle-ease),
        scale var(--motion-toggle) var(--motion-toggle-ease)`,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  numbersAway: {
    pointerEvents: 'none',
    opacity: 0,
    scale: 0.96,
  },
  number: {
    '--burni-number-reach': '86px',
    'position': 'absolute',
    'top': '50%',
    'left': '50%',
    'display': 'grid',
    'placeItems': 'center',
    'width': '32px',
    'height': '32px',
    'margin': '-16px',
    'fontSize': 'var(--text-ui)',
    'fontVariantNumeric': 'tabular-nums',
    'lineHeight': 1,
    'color': 'var(--foreground)',
    'userSelect': 'none',
    'borderRadius': '50%',
  },
  numberAt: (angle: number) => ({
    translate: `calc(var(--burni-number-reach) * sin(${String(angle)}deg))
      calc(var(--burni-number-reach) * -1 * cos(${String(angle)}deg))`,
  }),
  numberInner: {
    '--burni-number-reach': '55px',
    'fontSize': 'var(--text-figure)',
    'color': 'var(--muted-foreground)',
  },
  numberBarred: {
    color: 'var(--faint)',
    cursor: 'default',
    opacity: 0.6,
  },
  // Ink on the accent.
  numberLit: {
    fontWeight: 500,
    color: 'white',
  },
  numberLitBarred: {
    opacity: 0.55,
  },
  hand: {
    'position': 'absolute',
    'top': '50%',
    'left': '50%',
    'width': '1.5px',
    'height': vars['--burni-clock-reach'],
    'marginInlineStart': '-.75px',
    'pointerEvents': 'none',
    'backgroundColor': 'var(--primary)',
    'transformOrigin': 'top',
    'rotate': `calc(${vars['--burni-clock-turn']} * 1deg + 180deg)`,
    'transition': {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    // The hub.
    '::before': {
      position: 'absolute',
      top: '-3px',
      left: '-2.25px',
      width: '6px',
      height: '6px',
      content: '""',
      backgroundColor: 'var(--primary)',
      borderRadius: '50%',
    },
  },
  handEmpty: {
    opacity: 0.4,
  },
  // Its own disc in the accent, cut to the circle at the end of the hand.
  lit: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    backgroundColor: 'var(--primary)',
    clipPath: `circle(${vars['--burni-clock-bead']} at var(--burni-clock-x) var(--burni-clock-y))`,
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  dot: {
    position: 'absolute',
    top: '-2px',
    left: '-2px',
    width: '4px',
    height: '4px',
    pointerEvents: 'none',
    backgroundColor: 'white',
    borderRadius: '50%',
    opacity: {
      default: 0,
      [SHOWN]: 1,
    },
    translate: 'var(--burni-clock-x) var(--burni-clock-y)',
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  slider: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    borderRadius: '50%',
    outlineOffset: '2px',
  },
});
