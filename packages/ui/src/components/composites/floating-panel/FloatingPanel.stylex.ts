import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // `display` only while open, so the UA rule behind `hidden` still hides it.
  open: {
    display: 'flex',
  },
  root: {
    flexDirection: 'column',
    borderRadius: 'var(--radius-lg)',
  },
  maximized: {
    borderRadius: 0,
  },
  head: {
    alignItems: 'center',
    flexShrink: 0,
    gap: '8px',
    paddingInlineEnd: '10px',
  },
  drag: {
    flexGrow: 1,
    minWidth: 0,
    paddingBlock: '12px',
    paddingInlineStart: '16px',
  },
  title: {
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  actions: {
    display: 'flex',
    flexShrink: 0,
    gap: '2px',
  },
  // Room above for the focus ring of a control that comes first, which the scroller would cut.
  body: {
    paddingTop: '4px',
    paddingInline: '16px',
    paddingBottom: '16px',
  },
  // Half outside the panel, so a grip takes nothing from the head or from a scrollbar.
  edge: {
    width: '8px',
    height: '8px',
    margin: '-4px',
  },
  corner: {
    width: '16px',
    height: '16px',
    margin: '-6px',
  },
});
