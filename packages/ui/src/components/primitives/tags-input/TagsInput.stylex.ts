import * as stylex from '@stylexjs/stylex';

// The field shell is a one-line box off the size scale. A wrapping row of tags takes it back.
export const styles = stylex.create({
  root: {
    position: 'relative',
  },
  shell: {
    flexWrap: 'wrap',
    minWidth: 0,
    height: 'auto',
    minHeight: '36px',
    rowGap: '5px',
    outlineStyle: 'none',
  },
  sm: {
    minHeight: '28px',
    paddingBlock: '4px',
  },
  md: {
    paddingBlock: '5px',
  },
  tag: {
    display: 'inline-flex',
    maxWidth: '100%',
  },
  tagBody: {
    display: {
      'default': 'inline-flex',
      ':is([hidden])': 'none',
    },
    gap: '3px',
    alignItems: 'center',
    maxWidth: '100%',
    paddingBlock: '2px',
    paddingInlineStart: '7px',
    paddingInlineEnd: '3px',
    fontSize: 'var(--text-figure)',
    color: {
      'default': 'var(--foreground-2)',
      ':is([data-highlighted])': '#fff',
    },
    backgroundColor: {
      'default': 'var(--accent)',
      ':is([data-highlighted])': 'var(--primary)',
    },
    borderRadius: 'var(--radius-xs)',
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
      'default': 'currentcolor',
      ':hover': 'var(--destructive)',
    },
    borderRadius: 'var(--radius-xs)',
  },
  control: {
    minWidth: '7ch',
  },
  clear: {
    display: 'flex',
    flex: 'none',
    padding: '2px',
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
});
