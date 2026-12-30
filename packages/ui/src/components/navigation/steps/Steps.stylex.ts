import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '14px',
  },
  list: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  listVertical: {
    flexDirection: 'column',
    gap: 0,
    alignItems: 'stretch',
  },
  item: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
  },
  // Grows from its content, not from zero, so every bar takes the same share of the room left.
  itemStretched: {
    flexGrow: '1',
    flexShrink: '1',
    flexBasis: 'auto',
  },
  itemVertical: {
    flexDirection: 'column',
    gap: 0,
    alignItems: 'flex-start',
  },
  trigger: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
    padding: '4px',
    font: 'inherit',
    textAlign: 'start',
    borderRadius: 'var(--radius-md)',
    outlineOffset: '1px',
  },
  triggerLinear: {
    cursor: 'default',
  },
  mark: {
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '24px',
    height: '24px',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    backgroundColor: 'var(--sink)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
    transition: {
      'default': `color var(--motion-toggle) var(--motion-toggle-ease),
        background-color var(--motion-toggle) var(--motion-toggle-ease),
        box-shadow var(--motion-toggle) var(--motion-toggle-ease)`,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  markCurrent: {
    color: 'var(--primary-text)',
    backgroundColor: 'color-mix(in oklab, var(--primary) 16%, transparent)',
    boxShadow: 'inset 0 0 0 1.5px var(--primary), 0 0 0 3px color-mix(in oklab, var(--primary) 16%, transparent)',
  },
  markComplete: {
    color: 'var(--primary-foreground)',
    backgroundColor: 'var(--primary)',
    boxShadow: 'inset 0 0 0 1.5px var(--primary), 0 0 0 0 transparent',
  },
  // The number and the tick share the mark, one going as the other is drawn.
  number: {
    gridColumnStart: '1',
    gridRowStart: '1',
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  numberGone: {
    opacity: 0,
  },
  tick: {
    gridColumnStart: '1',
    gridRowStart: '1',
  },
  tickLine: {
    display: {
      'default': null,
      ':is(rect)': 'none',
    },
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeDasharray: '1 2',
    strokeDashoffset: 1,
    transition: {
      'default': 'stroke-dashoffset var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  tickDrawn: {
    strokeDashoffset: 0,
  },
  text: {
    display: 'grid',
    minWidth: 0,
  },
  title: {
    overflow: 'hidden',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    transition: {
      'default': 'color var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  titleCurrent: {
    color: 'var(--foreground)',
  },
  note: {
    overflow: 'hidden',
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  separator: {
    flex: '1',
    minWidth: '16px',
    height: '2px',
    backgroundColor: 'var(--border)',
    // Laid over the rule and let out along it, so the way behind fills up rather than lighting up.
    backgroundImage: 'linear-gradient(var(--primary) 0 0)',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '0% 100%',
    borderRadius: '999px',
    transition: {
      'default': 'background-size var(--motion-rise) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  separatorRtl: {
    backgroundPosition: 'right',
  },
  separatorVertical: {
    flex: 'none',
    minWidth: 0,
    width: '2px',
    height: '14px',
    marginBlock: '2px',
    // Centred under the mark: the trigger's 4px padding and half the 24px mark, less half the line.
    marginInlineStart: '15px',
    backgroundSize: '100% 0%',
  },
  separatorComplete: {
    backgroundSize: '100% 100%',
  },
  panel: {
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
    fontSize: 'var(--text-body)',
    lineHeight: 1.6,
    color: 'var(--foreground-2)',
    outlineOffset: '2px',
  },
  nav: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
  },
  // The machine disables the trigger at either end; this is that fact made visible.
  spent: {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
});
