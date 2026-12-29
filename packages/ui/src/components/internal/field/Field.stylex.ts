import * as stylex from '@stylexjs/stylex';

// The recessed field shell, shared by Input and Autocomplete, which draw the same control and
// differ only in what sits inside it.
export const field = stylex.create({
  root: {
    display: 'grid',
    // An input asks for some 150px, and would hold the field open past its container.
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5px',
  },
  // A grid floors a track at zero, and an empty `notes` has to take its gap back.
  column: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  notes: {
    '--note-gap': '5px',
    'display': 'block',
    'marginBlockStart': 'calc(-1 * var(--note-gap))',
  },
  // Where no gap comes before the notes, so there is none to take back.
  notesFlush: {
    marginBlockStart: 0,
  },
  // `hidden` would hold the baseline inside the fold, and tilt a row that stands on it.
  noteFold: {
    overflow: 'clip',
  },
  // An empty note has no baseline to offer the row it stands in.
  noteGone: {
    contain: 'layout',
  },
  // Held to the bottom, so an error that takes the place of a hint stands still while it opens.
  noteEnd: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  note: {
    display: 'block',
    flex: 'none',
    marginBlockStart: 'var(--note-gap)',
    marginInlineStart: 'var(--note-lead, 0px)',
  },
  label: {
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.07em',
  },
  required: {
    marginInlineStart: '3px',
    color: 'var(--destructive-text)',
  },
  shell: {
    display: 'flex',
    gap: '7px',
    alignItems: 'center',
    backgroundColor: 'var(--sink)',
    borderRadius: 'var(--radius-md)',
    // Four layers in every state, so each one eases into the next.
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px transparent, 0 0 0 6px transparent',
      ':hover': {
        'default': 'var(--sink-edge), inset 0 0 0 1px rgb(var(--veil) / .09), 0 0 0 6px transparent',
        ':focus-within': 'var(--ring-expanded)',
      },
      ':focus-within': 'var(--ring-expanded)',
    },
    transitionProperty: 'box-shadow, opacity',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      ':focus-within': 'var(--motion-toggle)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: {
      'default': 'var(--motion-ease)',
      ':focus-within': 'var(--motion-pop-ease)',
    },
  },
  invalid: {
    boxShadow: {
      'default': 'var(--sink-edge), inset 0 0 0 1px var(--destructive), 0 0 0 6px transparent',
      ':focus-within': 'var(--ring-invalid)',
    },
  },
  disabled: {
    pointerEvents: 'none',
    // A disabled Fieldset has faded what is in it already.
    opacity: 'var(--field-fade, .5)',
  },
  sm: {
    height: '28px',
    paddingInline: '9px',
  },
  md: {
    height: '36px',
    paddingInline: '11px',
  },
  control: {
    'flexGrow': 1,
    'minWidth': 0,
    'fontSize': 'var(--text-body)',
    'color': 'var(--foreground)',
    'outlineWidth': 0,
    'outlineStyle': 'none',
    '::placeholder': {
      color: 'var(--muted-foreground)',
    },
  },
  hint: {
    fontSize: 'var(--text-figure)',
    color: 'var(--muted-foreground)',
  },
  hintError: {
    color: 'var(--destructive-text)',
  },
});
