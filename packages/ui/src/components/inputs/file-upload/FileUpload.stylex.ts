import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Cut only below, where rows come and go: a focus ring stays whole at the sides.
  group: {
    position: 'relative',
    minWidth: 0,
    overflowY: 'clip',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  zone: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    alignItems: 'center',
    paddingBlock: '20px',
    paddingInline: '16px',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    textAlign: 'center',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-lg)',
    transitionProperty: 'background-color, color',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  zoneOver: {
    color: 'var(--foreground)',
    backgroundColor: 'color-mix(in oklab, var(--primary) 14%, var(--sink))',
  },
  // Half a pixel in, so that the line is one whole pixel.
  edge: {
    position: 'absolute',
    top: '.5px',
    left: '.5px',
    width: 'calc(100% - 1px)',
    height: 'calc(100% - 1px)',
    overflow: 'visible',
    pointerEvents: 'none',
  },
  line: {
    width: '100%',
    height: '100%',
    fill: 'none',
    stroke: 'rgb(var(--veil) / .22)',
    strokeDasharray: '4 4',
    strokeWidth: '1px',
    rx: 'calc(var(--radius-lg) - .5px)',
    transitionProperty: 'stroke',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  lineInvalid: {
    stroke: 'var(--destructive)',
  },
  lineOver: {
    stroke: 'var(--primary)',
  },
  list: {
    display: 'grid',
    gap: '2px',
    paddingBlockStart: '6px',
    paddingInlineStart: 0,
    marginBlock: 0,
    listStyleType: 'none',
  },
  listAfter: {
    paddingBlockStart: '2px',
  },
  row: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
    minHeight: '28px',
    paddingInlineStart: '10px',
    paddingInlineEnd: '4px',
    marginBlock: 0,
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
  },
  icon: {
    color: 'var(--muted-foreground)',
  },
  iconRefused: {
    color: 'var(--destructive-text)',
  },
  name: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  nameRefused: {
    color: 'var(--muted-foreground)',
  },
  note: {
    flexShrink: 0,
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
  },
  noteRefused: {
    color: 'var(--destructive-text)',
  },
});
