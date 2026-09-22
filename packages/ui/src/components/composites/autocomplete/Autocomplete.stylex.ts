import * as stylex from '@stylexjs/stylex';

// On the root, so the toggle can see that the list is open.
export const openMarker = stylex.defineMarker();

export const styles = stylex.create({
  // Relative because the listbox is positioned against it, and stacked because it holds a label
  // above a control, the same as any other field.
  root: {
    position: 'relative',
  },
  toggle: {
    display: 'flex',
    flex: 'none',
    padding: '2px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground)',
    },
    borderRadius: 'var(--radius-xs)',
    // An explicit base, because a rotate transition from the initial `none` cannot interpolate
    // and parks at its start value.
    rotate: {
      default: '0deg',
      [stylex.when.ancestor('[data-open]', openMarker)]: '180deg',
    },
    transition: {
      'default': 'rotate var(--motion-state), color var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  listbox: {
    width: '100%',
    padding: '5px',
    margin: 0,
    borderRadius: 'var(--radius-xl)',
    listStyle: 'none',
    maxHeight: 'var(--lnt-listbox-max, 15.5rem)',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    transformOrigin: {
      'default': 'top center',
      ':is([data-side="top"])': 'bottom center',
    },
    display: {
      'default': 'block',
      ':is([hidden])': 'none',
    },
  },
  // Offering what was typed rather than something that already existed, so it reads quieter than
  // a real match until the eye reaches the text it names.
  create: {
    color: 'var(--muted-foreground)',
  },
  empty: {
    paddingBlock: '14px',
    paddingInline: '9px',
    fontSize: 'var(--text-body)',
    color: 'var(--faint)',
    textAlign: 'center',
  },
});
