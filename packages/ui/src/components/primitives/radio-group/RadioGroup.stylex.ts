import * as stylex from '@stylexjs/stylex';

// The hidden input carries Zag's own visually-hidden style, so nothing here positions it.
export const styles = stylex.create({
  field: {
    display: 'grid',
    gap: '5px',
    justifyItems: 'start',
  },
  root: {
    display: 'grid',
    gap: '9px',
    justifyItems: 'start',
  },
  horizontal: {
    gridAutoFlow: 'column',
    gridAutoColumns: 'max-content',
    gap: '18px',
    alignItems: 'center',
  },
  item: {
    'display': 'inline-flex',
    'gap': '9px',
    'alignItems': 'flex-start',
    'cursor': 'pointer',
    'userSelect': 'none',
    'WebkitTapHighlightColor': 'transparent',
    '--burni-radio-name-color': {
      'default': 'initial',
      ':hover': 'var(--foreground)',
    },
  },
  itemDisabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  dot: {
    '--burni-radio-dot-scale': {
      'default': 0,
      ':is([data-state="checked"])': 1,
    },
    'display': 'grid',
    'flex': 'none',
    'placeItems': 'center',
    'width': '16px',
    'height': '16px',
    'marginBlockStart': '1px',
    'backgroundColor': {
      'default': 'var(--sink)',
      ':is([data-state="checked"])': 'var(--primary)',
    },
    'borderRadius': '999px',
    'boxShadow': {
      'default': 'var(--sink-edge)',
      ':is([data-state="checked"])': 'var(--shadow-mark)',
    },
    'transitionProperty': 'background-color, box-shadow',
    'transitionDuration': {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    'transitionTimingFunction': 'var(--motion-ease)',
    'outlineWidth': {
      'default': 0,
      ':is([data-focus-visible])': '2px',
    },
    'outlineStyle': {
      'default': 'none',
      ':is([data-focus-visible])': 'solid',
    },
    'outlineColor': {
      'default': null,
      ':is([data-focus-visible])': 'var(--ring)',
    },
    'outlineOffset': '2px',
    '::after': {
      content: '""',
      width: '6px',
      height: '6px',
      backgroundColor: '#fff',
      borderRadius: '999px',
      scale: 'var(--burni-radio-dot-scale, 0)',
      transition: {
        'default': 'scale 160ms var(--motion-ease)',
        '@media (prefers-reduced-motion: reduce)': 'none',
      },
    },
  },
  dotInvalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  name: {
    fontSize: 'var(--text-body)',
    lineHeight: 1.45,
    color: 'var(--burni-radio-name-color, var(--foreground-2))',
  },
});
