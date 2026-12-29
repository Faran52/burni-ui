import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  group: {
    minWidth: 0,
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  zone: {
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
    borderColor: 'var(--input)',
    borderStyle: 'dashed',
    borderWidth: '1px',
    borderRadius: 'var(--radius-lg)',
    transitionProperty: 'background-color, border-color',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  zoneInvalid: {
    borderColor: 'var(--destructive)',
  },
  zoneOver: {
    color: 'var(--foreground)',
    backgroundColor: 'color-mix(in oklab, var(--primary) 14%, var(--sink))',
    borderColor: 'var(--primary)',
  },
  list: {
    display: 'grid',
    gap: '2px',
    paddingInlineStart: 0,
    marginBlockStart: '6px',
    marginBlockEnd: '0',
    listStyleType: 'none',
  },
  row: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    minWidth: 0,
    minHeight: '28px',
    paddingInlineStart: '9px',
    marginBlock: 0,
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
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
