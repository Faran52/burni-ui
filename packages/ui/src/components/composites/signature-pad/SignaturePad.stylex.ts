import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  frame: {
    position: 'relative',
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  // The posted picture is cut to this size: SignaturePad's constants hold it too.
  pad: {
    width: '360px',
    maxWidth: '100%',
    height: '144px',
    overflow: 'hidden',
    cursor: 'crosshair',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--sink-edge)',
    outlineOffset: '2px',
  },
  invalid: {
    boxShadow: 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
  },
  readOnly: {
    cursor: 'default',
    backgroundColor: 'transparent',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  ink: {
    fill: 'var(--foreground)',
  },
  guide: {
    position: 'absolute',
    insetInline: '20px',
    bottom: '36px',
    height: '1px',
    pointerEvents: 'none',
    backgroundColor: 'var(--border)',
    transitionProperty: 'opacity',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  clear: {
    position: 'absolute',
    insetInlineEnd: '6px',
    bottom: '4px',
    transitionProperty: 'opacity, visibility',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  clearGone: {
    visibility: 'hidden',
    opacity: 0,
  },
  signed: {
    opacity: 0,
  },
});
