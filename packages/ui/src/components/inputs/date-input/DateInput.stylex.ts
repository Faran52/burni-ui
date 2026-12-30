import * as stylex from '@stylexjs/stylex';

// The shell is internal/field, the same box Input draws. This is only the date inside it.
export const styles = stylex.create({
  shell: {
    cursor: 'text',
  },
  shellReadOnly: {
    cursor: 'default',
  },
  // Text rather than a flex row, so the order follows the date's own direction.
  group: {
    marginInline: '-2px',
    fontSize: 'var(--text-body)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground)',
    whiteSpace: 'nowrap',
  },
  segment: {
    display: 'inline-block',
    paddingInline: '2px',
    borderRadius: 'var(--radius-xs)',
    outlineStyle: 'none',
    color: {
      'default': 'inherit',
      ':focus': 'var(--primary-foreground)',
    },
    backgroundColor: {
      'default': 'transparent',
      ':focus': 'var(--primary)',
    },
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  placeholder: {
    color: {
      'default': 'var(--muted-foreground)',
      ':focus': 'var(--primary-foreground)',
    },
  },
  segmentReadOnly: {
    color: 'inherit',
    backgroundColor: {
      'default': 'transparent',
      ':focus': 'var(--accent)',
    },
  },
  literal: {
    color: 'var(--faint)',
    whiteSpace: 'pre',
  },
});
