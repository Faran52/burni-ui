import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // place-items is start, not center: a dialog that grows downward from a fixed offset stays put
  // as its content changes, and one centred vertically walks up the screen while you read it.
  scrim: {
    position: 'fixed',
    inset: 0,
    zIndex: 60,
    placeItems: 'start center',
    paddingTop: '12vh',
    paddingRight: '16px',
    paddingBottom: '16px',
    paddingLeft: '16px',
    backgroundColor: 'rgb(0 0 0 / .42)',
    backdropFilter: 'blur(3px)',
  },
  /*
   * Composed after the shared surface, which carries the keyframes and the popover clock. Only
   * the clock changes: a dialog arrives on `rise` and leaves on `leave`, which is what the motion
   * table gives it, and at popover speed it snapped in and out like something much smaller.
   */
  arriving: {
    animationDuration: 'var(--motion-rise)',
    animationTimingFunction: 'var(--motion-rise-ease)',
  },
  leaving: {
    animationDuration: 'var(--motion-leave)',
    animationTimingFunction: 'var(--motion-leave-ease)',
  },
  // `display` only while open, so the UA rule behind `hidden` still hides it. A class that sets
  // display outranks that rule, which is why the closed state used to need an attribute selector.
  scrimOpen: {
    display: 'grid',
  },
  root: {
    width: 'min(440px, 100%)',
    padding: '20px',
    outlineWidth: 0,
    outlineStyle: 'none',
    borderRadius: 'var(--radius-lg)',
  },
  sm: {
    width: 'min(360px, 100%)',
  },
  lg: {
    width: 'min(640px, 100%)',
  },
  // A sheet pins its head and foot and scrolls only the body, so the actions never leave the
  // screen no matter how long the content is.
  sheet: {
    display: 'flex',
    flexDirection: 'column',
    width: 'min(560px, 100%)',
    height: 'min(620px, 76vh)',
    padding: 0,
  },
  head: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
  },
  headSheet: {
    paddingTop: '18px',
    paddingRight: '20px',
    paddingBottom: '14px',
    paddingLeft: '20px',
  },
  title: {
    flexGrow: 1,
    fontSize: 'var(--text-value)',
    fontWeight: 500,
    color: 'var(--foreground)',
  },
  note: {
    marginTop: '6px',
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--muted-foreground)',
  },
  bodySheet: {
    flexGrow: 1,
    minHeight: 0,
    paddingBlock: 0,
    paddingInline: '20px',
    overflowY: 'auto',
  },
  foot: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
    marginTop: '18px',
  },
  footSheet: {
    paddingTop: '14px',
    paddingRight: '20px',
    paddingBottom: '18px',
    paddingLeft: '20px',
    marginTop: 0,
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: 'var(--hair)',
  },
});
