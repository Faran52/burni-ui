import * as stylex from '@stylexjs/stylex';

// Opaque role tokens only. An alpha fill renders differently on glass and on a panel, and a
// segmented control sits on both.
const SELECTED = 'inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .35)';

export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    gap: '2px',
    padding: '2px',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--sink-edge)',
  },
  option: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    cursor: 'default',
    paddingBlock: '4px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    color: {
      'default': 'var(--muted-foreground)',
      ':hover': 'var(--foreground-2)',
    },
    borderRadius: 'var(--radius-sm)',
    transition: {
      'default': 'color 140ms var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '1px',
  },
  optionSelected: {
    color: 'var(--foreground)',
  },
  // Only when no thumb is travelling. With one, the fill is the thumb and drawing it twice leaves
  // the old cell lit until the spring lands.
  optionStill: {
    backgroundColor: 'var(--accent)',
    boxShadow: SELECTED,
  },
  optionStillFlat: {
    boxShadow: 'none',
  },
  /*
   * Placed by the machine, which measures the checked item and writes `--left` and `--width` onto
   * this element along with the transition it drives them with. The two custom properties below
   * are the knobs it reads; everything else here is the thumb's own paint.
   */
  thumb: {
    '--transition-duration': 'var(--motion-fast)',
    '--transition-timing-function': 'var(--motion-ease)',
    'insetBlock': '2px',
    'zIndex': 0,
    'width': 'var(--width)',
    'backgroundColor': 'var(--accent)',
    'borderRadius': 'var(--radius-sm)',
    'boxShadow': SELECTED,
  },
  thumbFlat: {
    boxShadow: 'none',
  },
});
