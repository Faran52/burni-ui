import * as stylex from '@stylexjs/stylex';

const popIn = stylex.keyframes({
  from: {
    scale: '.97',
  },
  to: {
    scale: '1',
  },
});

// Zag measures the panel a frame after it opens, and until then it stands where the last one did.
const placing = stylex.keyframes({
  'from, 99%': {
    visibility: 'hidden',
  },
  'to': {
    visibility: 'visible',
  },
});

const fromStart = stylex.keyframes({
  from: {
    opacity: 0,
    translate: '-10px 0',
  },
});

const fromEnd = stylex.keyframes({
  from: {
    opacity: 0,
    translate: '10px 0',
  },
});

const OPEN = ':is([data-state="open"])';

export const styles = stylex.create({
  root: {
    position: 'relative',
    width: 'fit-content',
    maxWidth: '100%',
  },
  list: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2px',
    padding: 0,
    margin: 0,
    listStyleType: 'none',
  },
  entry: {
    display: 'flex',
    gap: '5px',
    alignItems: 'center',
    height: '28px',
    paddingInline: '10px',
    fontSize: 'var(--text-ui)',
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground)',
      [OPEN]: 'var(--foreground)',
    },
    textDecorationLine: 'none',
    whiteSpace: 'nowrap',
    borderRadius: 'var(--radius-md)',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      [OPEN]: 'var(--accent)',
    },
    transitionProperty: 'color, background-color',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  entryCurrent: {
    fontWeight: 500,
    color: 'var(--foreground)',
  },
  chevron: {
    display: 'flex',
    flex: 'none',
    rotate: '0deg',
    transition: {
      'default': 'rotate var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  chevronOpen: {
    rotate: '180deg',
  },
  // Zag 1.49 never measures a panel that is open from the start, so that one sizes itself.
  // `left` and not the logical inset: Zag's offset is physical in either reading direction.
  viewport: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    left: 0,
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    width: 'var(--viewport-width, max-content)',
    height: 'var(--viewport-height, auto)',
    overflow: 'hidden',
    borderRadius: 'var(--radius-lg)',
    translate: 'var(--viewport-x, 0) 0',
    transitionTimingFunction: 'var(--motion-pop-ease)',
    transitionDuration: 'var(--motion-toggle)',
    transitionProperty: {
      'default': 'translate, width, height',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  arriving: {
    animationName: {
      'default': `${popIn}, ${placing}`,
      '@media (prefers-reduced-motion: reduce)': placing,
    },
    animationDuration: {
      'default': 'var(--motion-pop), 50ms',
      '@media (prefers-reduced-motion: reduce)': '50ms',
    },
  },
  content: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    gap: '1px',
    width: 'max-content',
    minWidth: '190px',
    maxWidth: 'min(20rem, calc(100vw - 24px))',
    padding: '5px',
    margin: 0,
    listStyleType: 'none',
    animationName: {
      'default': null,
      ':is([data-motion="from-start"])': fromStart,
      ':is([data-motion="from-end"])': fromEnd,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-toggle)',
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
  // The next item stands to the left of this one.
  contentRtl: {
    animationName: {
      'default': null,
      ':is([data-motion="from-start"])': fromEnd,
      ':is([data-motion="from-end"])': fromStart,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  link: {
    position: 'relative',
    display: 'block',
    paddingBlock: '7px',
    paddingInline: '9px',
    fontSize: 'var(--text-body)',
    color: {
      'default': 'var(--foreground-2)',
      ':is(:hover, :focus-visible)': 'var(--foreground)',
    },
    textDecorationLine: 'none',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: {
      'default': 'transparent',
      ':is(:hover, :focus-visible)': 'var(--accent)',
    },
    outlineOffset: '-2px',
  },
  linkCurrent: {
    'color': 'var(--foreground)',
    '::before': {
      content: '""',
      position: 'absolute',
      insetBlock: '7px',
      insetInlineStart: 0,
      width: '3px',
      borderStartEndRadius: '999px',
      borderEndEndRadius: '999px',
      backgroundColor: 'var(--primary)',
    },
  },
  detail: {
    display: 'block',
    marginBlockStart: '2px',
    fontSize: 'var(--text-figure)',
    lineHeight: 1.45,
    color: 'var(--muted-foreground)',
    textWrap: 'pretty',
  },
});
