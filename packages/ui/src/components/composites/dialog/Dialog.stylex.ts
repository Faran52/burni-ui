import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Top-aligned, not centred: a dialog centred vertically walks up the screen as its content grows.
  scrim: {
    position: 'fixed',
    inset: 0,
    zIndex: 60,
    alignItems: 'start',
    paddingTop: '12vh',
    paddingRight: '16px',
    paddingBottom: '16px',
    paddingLeft: '16px',
    backgroundColor: 'var(--scrim)',
  },
  // Composed after the shared surface, which carries the keyframes and the popover clock.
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
  // Full width, centring its dialog, so a size resolves against the screen and not the text.
  positioner: {
    display: 'grid',
    justifyItems: 'center',
  },
  root: {
    width: 'min(440px, 100%)',
    padding: '20px',
    outlineWidth: 0,
    outlineStyle: 'none',
    borderRadius: 'var(--radius-xl)',
  },
  sm: {
    width: 'min(360px, 100%)',
  },
  lg: {
    width: 'min(640px, 100%)',
  },
  // A tall dialog pins its head and foot and scrolls only the body, so the actions never leave the
  // screen no matter how long the content is.
  tall: {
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
  headPlain: {
    paddingBottom: '12px',
  },
  headTall: {
    paddingTop: '18px',
    paddingRight: '20px',
    paddingBottom: '14px',
    paddingLeft: '20px',
  },
  heading: {
    alignSelf: 'center',
    flexGrow: 1,
    minWidth: 0,
  },
  title: {
    margin: 0,
    fontSize: 'var(--text-value)',
    fontWeight: 500,
    color: 'var(--foreground)',
  },
  note: {
    marginTop: '6px',
    marginInline: 0,
    marginBottom: 0,
    fontSize: 'var(--text-body)',
    lineHeight: 1.55,
    color: 'var(--muted-foreground)',
  },
  bodyTall: {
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
  footTall: {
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
