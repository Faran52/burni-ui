import type { PassthroughKey, PassthroughProps, PassthroughValue } from '@types';

const allowed = (key: string): key is PassthroughKey => {
  return key.startsWith('data-') || key.startsWith('aria-');
};

// One stylesheet with BEM-ish names has nothing to merge, so this replaces clsx and tailwind-merge.
export const cx = (...parts: readonly (string | false | null | undefined)[]): string => {
  return parts.filter(Boolean).join(' ');
};

// A runtime filter as well as a type: a JavaScript consumer has no compiler, and a silently
// honoured onKeyDown would break a keyboard contract the component promises.
export const passthrough = (rest: PassthroughProps): PassthroughProps => {
  const out: Partial<Record<PassthroughKey, PassthroughValue>> & { id?: string } = {};

  for (const [key, value] of Object.entries(rest)) {
    if (key === 'id' && typeof value === 'string') {
      out.id = value;
    }
    else if (allowed(key) && value !== undefined) {
      out[key] = value as PassthroughValue;
    }
  }

  return out;
};
