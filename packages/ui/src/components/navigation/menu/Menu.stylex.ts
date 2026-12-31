import * as stylex from '@stylexjs/stylex';

// The panel padding, and the distance a submenu has to clear to sit beside its parent rather than
// on it: Zag anchors a submenu to the trigger row, and the row is inset by exactly this much.
export const panelPad = 5;

export const styles = stylex.create({
  // Chrome, so it takes the material. The menu inside it scrolls; the row comes from Option.
  panel: {
    minWidth: '190px',
    maxWidth: 'min(20rem, calc(100vw - 24px))',
    overflow: 'hidden',
    borderRadius: 'var(--radius-lg)',
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
  },
  scroller: {
    padding: panelPad,
    outlineStyle: 'none',
    overscrollBehavior: 'contain',
  },
  groupLabel: {
    paddingTop: '7px',
    paddingRight: '9px',
    paddingBottom: '5px',
    paddingLeft: '9px',
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    color: 'var(--muted-foreground)',
  },
  // Clamped inside the padding, where a second line would show through.
  groupText: {
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 1,
  },
  separator: {
    height: '1px',
    marginBlock: '5px',
    marginInline: '4px',
    backgroundColor: 'rgb(var(--veil) / .08)',
  },
  separatorFlat: {
    backgroundColor: 'var(--hair)',
  },
  // A row that owns a submenu stays lit while its child is showing, so the trail back to the
  // trigger is visible rather than something the eye has to remember.
  open: {
    color: 'var(--foreground)',
    backgroundColor: 'var(--accent)',
  },
  // Points the way in. It is the same chevron the trigger uses, turned a quarter.
  into: {
    color: 'var(--faint)',
    rotate: '0deg',
  },
  intoRtl: {
    rotate: '180deg',
  },
});
