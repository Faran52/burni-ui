import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  area: {
    display: 'inline-flex',
  },
  // Shared by the preview and the input, so swapping one for the other moves nothing.
  box: {
    paddingBlock: '4px',
    paddingInline: '7px',
    fontSize: 'var(--text-body)',
    borderRadius: 'var(--radius-sm)',
  },
  preview: {
    boxSizing: 'border-box',
    // One line, so an empty preview is as tall as the input it becomes.
    minHeight: 'calc(1lh + 8px)',
    color: {
      'default': 'var(--foreground)',
      ':is([data-placeholder-shown])': 'var(--muted-foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    cursor: 'text',
    outlineOffset: '1px',
  },
  previewReadOnly: {
    backgroundColor: 'transparent',
    cursor: 'auto',
  },
  control: {
    minWidth: 0,
    color: 'var(--foreground)',
    backgroundColor: 'var(--sink)',
    boxShadow: {
      'default': 'var(--sink-edge)',
      ':focus': 'var(--ring-expanded)',
    },
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  controlInvalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive)',
      ':focus': 'var(--ring-invalid)',
    },
  },
  actions: {
    display: 'flex',
    flex: 'none',
    gap: '3px',
  },
  action: {
    display: {
      'default': 'flex',
      ':is([hidden])': 'none',
    },
    padding: '4px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-xs)',
    outlineOffset: '1px',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
});
