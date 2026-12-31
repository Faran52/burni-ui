import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  // The well, so it can ease in while the text and the input trade places at once.
  area: {
    display: 'inline-flex',
    minWidth: 0,
    borderRadius: 'var(--radius-sm)',
    transitionProperty: 'background-color, box-shadow',
    transitionDuration: {
      'default': 'var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  areaFill: {
    flexGrow: 1,
  },
  areaReady: {
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(var(--veil) / .05)',
    },
    boxShadow: {
      'default': 'none',
      ':hover': 'inset 0 0 0 1px rgb(var(--veil) / .09)',
    },
  },
  areaEditing: {
    backgroundColor: 'var(--sink)',
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':focus-within': 'var(--ring-expanded)',
    },
  },
  areaInvalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
      ':focus-within': 'var(--ring-invalid)',
    },
  },
  // Shared by the preview and the input, so swapping one for the other moves nothing.
  box: {
    paddingBlock: '4px',
    paddingInline: '7px',
    fontSize: 'var(--text-body)',
    borderRadius: 'var(--radius-sm)',
  },
  boxFill: {
    flexGrow: 1,
  },
  preview: {
    boxSizing: 'border-box',
    // One line, so an empty preview is as tall as the input it becomes.
    minHeight: 'calc(1lh + 8px)',
    color: {
      'default': 'var(--foreground)',
      ':is([data-placeholder-shown])': 'var(--muted-foreground)',
    },
    cursor: 'text',
    outlineOffset: '1px',
  },
  previewReadOnly: {
    cursor: 'auto',
  },
  control: {
    minWidth: 0,
    color: 'var(--foreground)',
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  actions: {
    display: 'flex',
    flex: 'none',
    gap: '3px',
  },
  action: {
    // Its place is kept while it is away, so long text is cut at the same letter.
    display: 'flex',
    visibility: {
      'default': 'visible',
      ':is([aria-hidden="true"])': 'hidden',
    },
    opacity: {
      'default': 1,
      ':is([aria-hidden="true"])': 0,
    },
    padding: '4px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(var(--veil) / .06)',
      ':active': 'rgb(var(--veil) / .12)',
    },
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '1px',
    transitionProperty: 'opacity, visibility, color, background-color',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
});
