import * as stylex from '@stylexjs/stylex';

// The field shell is a one-line box off the size scale. A wrapping row of tags takes it back.
export const styles = stylex.create({
  root: {
    position: 'relative',
  },
  // The field shell is the frame, which eases to the height of the row inside it.
  shell: {
    position: 'relative',
    alignItems: 'flex-start',
    minWidth: 0,
    height: 'auto',
    paddingInline: 0,
    outlineStyle: 'none',
  },
  sm: {
    '--well': '28px',
    '--row': '20px',
    '--inset': '9px',
  },
  md: {
    '--well': '36px',
    '--row': '22px',
    '--inset': '11px',
  },
  tags: {
    display: 'flex',
    flexGrow: 1,
    flexWrap: 'wrap',
    gap: '5px',
    alignItems: 'center',
    minWidth: 0,
    minHeight: 'var(--well)',
    // One row fills the box exactly, so a second one moves nothing in the first.
    paddingBlock: 'calc((var(--well) - var(--row)) / 2)',
    paddingInline: 'var(--inset)',
  },
  // The clear button's place, kept while there is nothing to clear.
  tagsClearable: {
    paddingInlineEnd: 'calc(var(--inset) + 22px)',
  },
  // As wide as what is typed, so it shares a row while there is room.
  control: {
    boxSizing: 'border-box',
    minWidth: '48px',
    maxWidth: '100%',
    height: 'var(--row)',
    fieldSizing: 'content',
  },
  tag: {
    display: 'inline-flex',
    maxWidth: '100%',
  },
  tagBody: {
    '--cross': {
      'default': 'var(--muted-foreground)',
      ':is([data-highlighted])': 'var(--primary-foreground)',
    },
    'display': {
      'default': 'inline-flex',
      ':is([hidden])': 'none',
    },
    'gap': '3px',
    'alignItems': 'center',
    'boxSizing': 'border-box',
    'maxWidth': '100%',
    'height': 'var(--row)',
    'paddingInlineStart': '7px',
    'paddingInlineEnd': '3px',
    'fontSize': 'var(--text-figure)',
    'color': {
      'default': 'var(--foreground-2)',
      ':is([data-highlighted])': 'var(--primary-foreground)',
    },
    'backgroundColor': {
      'default': 'var(--accent)',
      ':is([data-highlighted])': 'var(--primary)',
    },
    'borderRadius': 'var(--radius-xs)',
  },
  tagBodyPlain: {
    paddingInlineEnd: '7px',
  },
  tagText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  tagInput: {
    maxWidth: '100%',
    fontSize: 'var(--text-figure)',
    color: 'var(--foreground)',
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  remove: {
    display: 'flex',
    flex: 'none',
    padding: '2px',
    color: {
      'default': 'var(--cross)',
      ':hover': 'currentcolor',
    },
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'rgb(var(--veil) / .1)',
      ':active': 'rgb(var(--veil) / .18)',
    },
    borderRadius: '999px',
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  clear: {
    position: 'absolute',
    insetBlockStart: 'calc((var(--well) - 16px) / 2)',
    insetInlineEnd: 'var(--inset)',
  },
});
